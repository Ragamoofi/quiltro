import { RING_WAVES_MIN, spawnPerSecond } from '../../data/balance.ts';
import { ELITE, ENEMIGOS, GUARDIAN } from '../../data/enemigos.ts';
import { ambienteAt, ZONAS } from '../../data/zonas.ts';
import { MODO } from '../../data/modos.ts';
import { nivelDef, type NivelDef } from '../../data/niveles.ts';
import { NIVEL_MINUTOS, segundoDoc, TOPE_TOTAL, type EventoOleada, type OleadaDef } from '../../data/oleadas.ts';
import { t } from '../../i18n/index.ts';
import type { RunContext } from '../context.ts';
import { IMPLEMENTED_ENEMIES } from '../entities/enemies.ts';

/**
 * The director: spawns follow the GDD curve (1,5 + 0,6·t + 0,05·t² per second)
 * with the current zone's enemies. Pigeons arrive as flocks in the Centro, an
 * elite every 60 s (the puma in Patagonia), and a ring of enemies at minutes
 * 2, 5, 8 and 11 ("¡Te rodearon!"). While a boss is on screen the crowd thins.
 */
/** Seconds before the first big boss, and between big bosses (the document's tables squeezed into 15 minutes are too dense otherwise). */
const PRIMER_JEFE = 150;
const HUECO_JEFES = 55;

export class Spawner {
  private acc = 0;
  private nextFlock = 18;
  private nextElite: number = ELITE.every;
  private readonly ringsDone = new Set<number>();
  private introDone = false;
  private readonly guardiansDone = new Set<string>();
  /** Max enemies alive (GDD: 300 desktop, 180 mobile). */
  cap = 300;
  enabled = true;
  /** Level mode (the document's 30-minute stages): per-minute waves instead of the old curve. */
  waves = false;
  /** Infinito mode: no Pelada, the waves start over every 30 minutes, tougher each time. */
  infinito = false;
  /** Minutes the trip lasts: the document's minutes are squeezed into them. */
  duracion = 15;
  private cycle = 0;
  /** Big bosses wait in line: none before the first breather, then at most one per gap (the shining and plated mosquitoes are no queue). */
  private colaJefes: string[] = [];
  private ultimoJefe = -999;
  private base: { hp: number; damage: number; spawn: number } | null = null;
  /** The level being played (its waves and the look of its swarms and walls). */
  nivel: NivelDef = nivelDef(1);
  onStageBoss: (id: string, hpPerLevel: number) => void = () => {};
  private waveMinute = -1;
  private waveT = 0;
  private eventT = 0;
  private nextPelada: number = NIVEL_MINUTOS;

  /** Enemy ids for a zone at a kilometre (the environment decides; La Antártica mixes all of them). */
  pool(zoneId: string, km = -1): string[] {
    if (zoneId === 'antartica') return IMPLEMENTED_ENEMIES.filter((id) => id !== 'paloma');
    const zone = ZONAS.find((z) => z.id === zoneId);
    const env = zone && km >= 0 ? ambienteAt(zone.id, km) : undefined;
    const source = env?.enemies ?? zone?.enemies ?? [];
    const list = source.filter((id) => IMPLEMENTED_ENEMIES.includes(id) && id !== 'paloma');
    return list.length > 0 ? list : ['zancudo'];
  }

  /** Relative spawn weight: the small fry are common, tanks and chargers rare. */
  private weight(id: string): number {
    return ({ zancudo: 10, jote: 3, guanaco: 2, micro: 1.2, colectivo: 1.4, rata: 9, gaviota: 3, loboMarino: 1, chonchon: 8, camahueto: 1.5, basilisco: 2, tempano: 1.5, chingue: 6 } as Record<string, number>)[id] ?? 2;
  }

  update(dt: number, ctx: RunContext, viewW: number, viewH: number, zoneId: string, bossActive: boolean, km = -1): void {
    if (!this.enabled || ctx.player.dead) return;
    const p = ctx.player;
    const minutes = ctx.time / 60;
    const edge = Math.hypot(viewW, viewH) / 2 + 12;
    if (this.waves) {
      this.updateWaves(dt, ctx, edge);
      return;
    }

    // Tutorial start (GDD): 6 slow zancudos close by at second 5.
    if (!this.introDone && ctx.time > 5) {
      this.introDone = true;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const e = ctx.enemies.spawn('zancudo', p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 110, 0, ctx);
        if (e) e.speed *= 0.5;
      }
    }

    const pool = this.pool(zoneId, km);
    const weights = pool.map((id) => this.weight(id));
    this.acc += spawnPerSecond(minutes) * (bossActive ? 0.4 : 1) * ctx.pasaje.spawn * (1 + ctx.mods.curse) * (1 + ctx.mods.charm / 200) * dt;
    while (this.acc >= 1) {
      const group = Math.min(Math.floor(this.acc), ctx.rngDirector.int(1, 4));
      this.acc -= group;
      if (ctx.enemies.activeCount >= this.cap) continue;
      const a = ctx.rngDirector.range(0, Math.PI * 2);
      const cx = p.x + Math.cos(a) * edge;
      const cy = p.y + Math.sin(a) * edge;
      const kind = pool[ctx.rngDirector.weighted(weights)] ?? 'zancudo';
      // Big ones come alone.
      const n = this.weight(kind) < 3 ? 1 : group;
      for (let i = 0; i < n; i++) {
        ctx.enemies.spawn(kind, cx + ctx.rngDirector.range(-10, 10), cy + ctx.rngDirector.range(-10, 10), minutes, ctx);
      }
    }

    if ((zoneId === 'centro' || zoneId === 'antartica') && ctx.time >= this.nextFlock && !bossActive) {
      this.nextFlock = ctx.time + ctx.rngDirector.range(16, 24) / (1 + minutes * 0.08);
      this.flock(ctx, viewW, viewH);
    }

    if (ctx.time >= this.nextElite) {
      // Catch-up guard (debug jumps): never fire a backlog of elites at once.
      this.nextElite = Math.max(this.nextElite + ELITE.every, ctx.time + ELITE.every * 0.5);
      const a = ctx.rngDirector.range(0, Math.PI * 2);
      const kind = zoneId === 'patagonia' ? ELITE.patagoniaElite : ctx.rngDirector.pick(pool);
      ctx.enemies.spawn(kind, p.x + Math.cos(a) * edge, p.y + Math.sin(a) * edge, minutes, ctx, true);
      // A gong, panned to the side it comes from: you know an elite arrived without looking.
      ctx.sfx.play('elite', { pan: Math.cos(a) });
    }

    // The zone's guardian: the toughest enemy of the place, once per zone, never during a boss.
    const zone = ZONAS.find((z) => z.id === zoneId);
    if (zone && zoneId !== 'antartica' && !bossActive && minutes >= zone.startMin + GUARDIAN.atMinutes && !this.guardiansDone.has(zoneId)) {
      this.guardiansDone.add(zoneId);
      if (minutes - zone.startMin - GUARDIAN.atMinutes < 0.5) this.guardian(ctx, zoneId, pool, edge);
    }

    for (const m of RING_WAVES_MIN) {
      if (minutes >= m && !this.ringsDone.has(m)) {
        this.ringsDone.add(m);
        if (bossActive || minutes - m > 0.25) continue;
        this.ring(ctx, 24 + m * 3, zoneId);
        ctx.banner(t('ui.rodeado'), 'r');
        ctx.sfx.play('alarma');
      }
    }
  }

  /**
   * The document's rule: every interval, if fewer enemies than the wave's minimum are alive they
   * are filled up; otherwise one of each kind appears. Bosses arrive at the start of their minute,
   * events fall outside the waves (luck makes them rarer) and at 30:00 comes La Pelada.
   */
  private updateWaves(dt: number, ctx: RunContext, edge: number): void {
    let minute = Math.floor(segundoDoc(ctx.time, this.duracion) / 60);
    if (this.infinito) {
      const cycle = Math.floor(minute / NIVEL_MINUTOS);
      this.base ??= { hp: ctx.pasaje.hp, damage: ctx.pasaje.damage, spawn: ctx.pasaje.spawn };
      if (cycle !== this.cycle) {
        this.cycle = cycle;
        ctx.pasaje.hp = this.base.hp * (1 + MODO.infinito.hp * cycle);
        ctx.pasaje.damage = this.base.damage * (1 + MODO.infinito.damage * cycle);
        ctx.pasaje.spawn = this.base.spawn * (1 + MODO.infinito.spawn * cycle);
      }
      minute %= NIVEL_MINUTOS;
    }
    if (minute >= NIVEL_MINUTOS) {
      if (minute >= this.nextPelada) {
        this.nextPelada = minute + 1;
        this.atEdge(ctx, 'laPelada', edge, true);
        ctx.banner(t('ui.pelada'), 'r');
        ctx.sfx.play('retumbo');
      }
      return;
    }
    const wave = this.nivel.oleadas[minute] as OleadaDef;
    if (minute !== this.waveMinute) {
      this.waveMinute = minute;
      this.waveT = 0;
      this.eventT = 20;
      for (const id of wave.bosses ?? []) {
        if (/(Lum|Pla|Luminoso|Plateado)$/.test(id)) {
          if (this.atEdge(ctx, id, edge, true)) ctx.sfx.play('elite');
        } else this.colaJefes.push(id);
      }
      if (wave.stageBoss) this.onStageBoss(wave.stageBoss.id, wave.stageBoss.hpPerLevel);
      this.pacing(ctx, wave, minute);
    }

    // Big bosses come out of the queue one at a time, never in the opening seconds.
    if (this.colaJefes.length > 0 && ctx.time >= PRIMER_JEFE && ctx.time - this.ultimoJefe >= HUECO_JEFES) {
      const id = this.colaJefes[0] as string;
      if (this.atEdge(ctx, id, edge, true)) {
        this.colaJefes.shift();
        this.ultimoJefe = ctx.time;
        ctx.sfx.play('elite');
      }
    }
    const curse = 1 + ctx.mods.curse;
    this.waveT -= dt;
    if (this.waveT <= 0) {
      this.waveT += wave.interval / (curse * ctx.pasaje.spawn);
      const min = Math.min(this.cap, Math.round(wave.min * ctx.pasaje.spawn) + Math.round(ctx.mods.charm));
      const missing = min - ctx.enemies.activeCount;
      // Filled over a few steps so a big wave does not appear in a single frame.
      const n = missing > 0 ? Math.min(missing, 30) : wave.enemies.length;
      for (let i = 0; i < n && ctx.enemies.activeCount < this.cap; i++) {
        this.atEdge(ctx, wave.enemies[i % wave.enemies.length] as string, edge);
      }
    }

    this.eventT -= dt;
    if (wave.events && this.eventT <= 0) {
      this.eventT = 20;
      for (const ev of wave.events) {
        if (ctx.rngDirector.chance(Math.min(1, 1 / Math.max(0.1, ctx.mods.luck)))) this.event(ctx, ev, edge);
      }
    }
  }

  /**
   * Breathers and surprises so thirty minutes never feel the same: every third minute, in turn, a rain
   * of sopaipillas, a tailwind or a ring of enemies closing in.
   */
  private pacing(ctx: RunContext, wave: OleadaDef, minute: number): void {
    if (minute < 2 || minute % 3 !== 2) return;
    const p = ctx.player;
    const kind = (Math.floor((minute - 2) / 3) + this.nivel.n) % 3;
    if (kind === 0) {
      ctx.food.dropValue(40 + ctx.progress.level * 3, p.x, p.y, ctx, 130);
      ctx.banner(t('ui.ritmoComida'), 'a', t('ui.ritmoComidaSub'));
      ctx.sfx.play('cargaLista', { pitch: 1.2 });
    } else if (kind === 1) {
      p.hasteT = Math.max(p.hasteT, 20);
      p.hasteAmount = Math.max(p.hasteAmount, 0.35);
      ctx.banner(t('ui.ritmoViento'), 'a', t('ui.ritmoVientoSub'));
      ctx.sfx.play('aleteo');
    } else {
      const n = 22;
      for (let i = 0; i < n && ctx.enemies.activeCount < TOPE_TOTAL; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.enemies.spawn(wave.enemies[i % wave.enemies.length] as string, p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 115, 0, ctx);
      }
      ctx.banner(t('ui.rodeado'), 'r');
      ctx.sfx.play('alarma');
    }
  }

  private atEdge(ctx: RunContext, id: string, edge: number, boss = false): boolean {
    if (ctx.enemies.activeCount >= TOPE_TOTAL) return false;
    const a = ctx.rngDirector.range(0, Math.PI * 2);
    const r = edge + ctx.rngDirector.range(0, 24);
    return !!ctx.enemies.spawn(id, ctx.player.x + Math.cos(a) * r, ctx.player.y + Math.sin(a) * r, 0, ctx, boss);
  }

  event(ctx: RunContext, kind: EventoOleada, edge: number): void {
    const p = ctx.player;
    if (kind === 'flores') {
      for (let i = 0; i < 28 && ctx.enemies.activeCount < TOPE_TOTAL; i++) {
        const a = (i / 28) * Math.PI * 2;
        ctx.enemies.spawn(this.nivel.muro, p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 115, 0, ctx);
      }
      return;
    }
    const id = kind === 'enjambre' ? this.nivel.enjambre : this.nivel.fantasmas;
    const a = ctx.rngDirector.range(0, Math.PI * 2);
    const cx = p.x + Math.cos(a) * edge;
    const cy = p.y + Math.sin(a) * edge;
    for (let i = 0; i < 20 && ctx.enemies.activeCount < TOPE_TOTAL; i++) {
      const e = ctx.enemies.spawn(id, cx + ctx.rngDirector.range(-28, 28), cy + ctx.rngDirector.range(-28, 28), 0, ctx);
      if (e) {
        e.tx = -Math.cos(a);
        e.ty = -Math.sin(a);
      }
    }
    ctx.sfx.play('aleteo');
  }

  /** Spawns the guardian: the highest-life enemy of the pool (the puma in Patagonia), as an elite. */
  private guardian(ctx: RunContext, zoneId: string, pool: string[], edge: number): void {
    const p = ctx.player;
    const hp = (id: string): number => ENEMIGOS.find((d) => d.id === id)?.hp ?? 0;
    const kind = zoneId === 'patagonia' ? ELITE.patagoniaElite : [...pool].sort((a, b) => hp(b) - hp(a))[0] ?? 'zancudo';
    const a = ctx.rngDirector.range(0, Math.PI * 2);
    const e = ctx.enemies.spawn(kind, p.x + Math.cos(a) * edge, p.y + Math.sin(a) * edge, ctx.time / 60, ctx, true);
    if (!e) return;
    e.guardian = true;
    e.maxHp = e.hp = e.hp * GUARDIAN.hpMult;
    ctx.banner(t('ui.guardian', { nombre: t(e.def.nameKey) }), 'r');
    ctx.sfx.play('elite', { pan: Math.cos(a) });
  }

  flock(ctx: RunContext, viewW: number, viewH: number): void {
    const p = ctx.player;
    const a = ctx.rngDirector.range(0, Math.PI * 2);
    const r = Math.hypot(viewW, viewH) / 2 + 30;
    const size = ctx.rngDirector.int(8, 15) + Math.floor(ctx.time / 60);
    ctx.enemies.spawnFlock(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, size, ctx.time / 60, ctx);
  }

  /** A full circle of the zone's smallest enemy closing in (harmless for the tutorial lesson). */
  ring(ctx: RunContext, count: number, zoneId = 'norte', harmless = false): void {
    const p = ctx.player;
    const minutes = ctx.time / 60;
    const pool = this.pool(zoneId);
    const kind = [...pool].sort((a, b) => this.weight(b) - this.weight(a))[0] ?? 'zancudo';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const e = ctx.enemies.spawn(kind, p.x + Math.cos(a) * 140, p.y - 8 + Math.sin(a) * 105, minutes, ctx);
      if (e) e.harmless = harmless;
    }
  }
}
