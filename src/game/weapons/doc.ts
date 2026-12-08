import { Container, Graphics, GraphicsContext } from 'pixi.js';
import { px } from '../../data/balance.ts';
import { C } from '../../ui/widgets.ts';
import type { RunContext } from '../context.ts';
import { Cooldown, type Weapon } from './weapon.ts';

/**
 * Fase 12.8: the weapons of the mechanics document that were missing, built from two families.
 * Every number (damage, cooldown, how many, how far, how long, how many enemies it goes through)
 * comes from data/armas.ts; here there is only the way each one moves and looks.
 *  - Bala: things that fly (in a pattern) and hurt what they cross.
 *  - Zona: things that appear (a column, a strike, a ring, a line, a slash) and hurt what is inside.
 */

type Patron = 'cercano' | 'azar' | 'cuatro' | 'diagonal' | 'ocho' | 'circulo' | 'opuestos' | 'adelante';
type Aspecto = 'punto' | 'raya' | 'ala' | 'hueso';

export interface BalaCfg {
  readonly kind: 'bala';
  readonly patron: Patron;
  readonly aspecto: Aspecto;
  readonly color: string;
  readonly borde: string;
  /** Pixels per second at 100 % of speed. */
  readonly vel: number;
  readonly tam: number;
  /** Spread of the shots of a volley (radians); 0 = all at the target. */
  readonly abanico?: number;
  /** It bounces off what it hits (this many times, in a random direction) instead of going through. */
  readonly rebota?: number;
  /** It bursts where it hits and where it ends. */
  readonly explota?: boolean;
  /** It fires only when the dog is hurt (and the cooldown is over). */
  readonly contra?: boolean;
  /** Seconds of life when the document gives no duration. */
  readonly vida?: number;
  /** Hits harder while the dog walks (the document's holy wind). */
  readonly caminando?: number;
  /** The cooldown runs faster while the dog walks (the celestial dust). */
  readonly rapidoAlCaminar?: boolean;
}

export interface ZonaCfg {
  readonly kind: 'zona';
  readonly forma: 'columna' | 'rayo' | 'aura' | 'lineas' | 'arco';
  /** Chance that a hit leaves the enemy unable to hurt (the document's disarm). */
  readonly desarme?: number;
  /** A hit slows the enemy (the cold). */
  readonly frio?: boolean;
  /** The strike falls anywhere near the dog instead of on an enemy. */
  readonly azar?: boolean;
  readonly color: string;
  readonly borde: string;
}

export type DocCfg = BalaCfg | ZonaCfg;

interface Bala {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  t: number;
  life: number;
  left: number;
  bounces: number;
  lastHit: number;
  damage: number;
  hit: Set<number>;
}

interface Estallido {
  x: number;
  y: number;
  r: number;
  t: number;
}

const MAX_BALAS = 400;

/**
 * The winged bullets come by the hundreds: redrawing them all into one Graphics every frame was the
 * game's worst stutter. Each is drawn once (wings up and down) and then only moved around.
 */
const ALAS = new Map<string, GraphicsContext>();

function ala(color: string, borde: string, flap: number): GraphicsContext {
  const key = `${color}${borde}${flap}`;
  let ctx = ALAS.get(key);
  if (!ctx) {
    ctx = new GraphicsContext()
      .rect(-1, -1, 3, 3).fill(C(color))
      .rect(-4, flap - 1, 3, 1).fill(C(borde))
      .rect(2, flap - 1, 3, 1).fill(C(borde));
    ALAS.set(key, ctx);
  }
  return ctx;
}

export class BalaDoc implements Weapon {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly alas: Graphics[] = [];
  private readonly cd = new Cooldown();
  private readonly near: number[] = [];
  private balas: Bala[] = [];
  private estallidos: Estallido[] = [];
  private queued = 0;
  private queueT = 0;
  private lastHp = -1;
  private contraCd = 0;
  private volleyNo = 0;

  readonly id: string;
  private readonly cfg: BalaCfg;

  constructor(id: string, cfg: BalaCfg) {
    this.id = id;
    this.cfg = cfg;
    this.root.addChild(this.g);
  }

  update(dt: number, ctx: RunContext): void {
    const p = ctx.player;
    const n = ctx.build.numbers(this.id, ctx.mods);
    const c = this.cfg;
    if (c.contra) {
      this.contraCd -= dt;
      if (this.lastHp >= 0 && p.hp < this.lastHp && this.contraCd <= 0 && !p.dead) {
        this.contraCd = Math.max(1, n.cooldown);
        this.queued = 1;
        this.queueT = 0;
      }
      this.lastHp = p.hp;
    } else if (!p.dead && this.queued <= 0 && this.cd.tick(c.rapidoAlCaminar && Math.hypot(p.vx, p.vy) > 6 ? dt * 2 : dt, n.cooldown)) {
      this.queued = Math.max(1, n.count);
      this.queueT = 0;
    }
    this.queueT -= dt;
    while (this.queued > 0 && this.queueT <= 0 && !p.dead) {
      this.queued--;
      this.queueT += n.interval > 0 ? n.interval : 0.08;
      this.volley(ctx, n);
    }
    const reach = 4 + c.tam;
    for (const b of this.balas) {
      b.prevX = b.x;
      b.prevY = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.t += dt;
      if (b.left <= 0) continue;
      ctx.grid.query(b.x, b.y, reach + 12, this.near);
      for (const id of this.near) {
        if (b.left <= 0) break;
        const e = ctx.enemies.get(id);
        if (!e?.active || b.hit.has(id) || id === b.lastHit) continue;
        if ((e.x - b.x) ** 2 + (e.y - b.y) ** 2 > (reach + e.radius) ** 2) continue;
        ctx.enemies.hit(e, b.damage, b.prevX, b.prevY, 70, ctx, this.id);
        if (c.explota) this.explode(b.x, b.y, ctx, n, id);
        if (c.rebota !== undefined) {
          b.lastHit = id;
          if (b.bounces-- <= 0) b.left = 0;
          else {
            const a = ctx.rng.range(0, Math.PI * 2);
            const s = Math.hypot(b.vx, b.vy);
            b.vx = Math.cos(a) * s;
            b.vy = Math.sin(a) * s;
            b.t = Math.min(b.t, b.life * 0.6);
          }
          break;
        }
        b.hit.add(id);
        b.left--;
      }
    }
    if (c.explota) for (const b of this.balas) if (b.t >= b.life && b.left > 0) this.explode(b.x, b.y, ctx, n, -1);
    this.balas = this.balas.filter((b) => b.left > 0 && b.t < b.life);
    for (const s of this.estallidos) s.t += dt;
    this.estallidos = this.estallidos.filter((s) => s.t < 0.25);
  }

  private explode(x: number, y: number, ctx: RunContext, n: ReturnType<RunContext['build']['numbers']>, skip: number): void {
    const r = Math.max(24, n.area);
    this.estallidos.push({ x, y, r, t: 0 });
    ctx.grid.query(x, y, r + 16, this.near);
    for (const id of this.near) {
      const e = ctx.enemies.get(id);
      if (!e?.active || id === skip) continue;
      if ((e.x - x) ** 2 + (e.y - y) ** 2 > (r + e.radius) ** 2) continue;
      ctx.enemies.hit(e, n.damage * 0.5, x, y, 90, ctx, this.id);
    }
    ctx.sfx.play('golpe', { pitch: 0.8, gain: 0.5 });
  }

  private volley(ctx: RunContext, n: ReturnType<RunContext['build']['numbers']>): void {
    const p = ctx.player;
    const c = this.cfg;
    const cx = p.x;
    const cy = p.y - 8;
    const angles: number[] = [];
    const total = Math.max(1, n.count);
    const target = ctx.enemies.nearest(cx, cy, px(320), 0);
    const toTarget = target ? Math.atan2(target.y - cy, target.x - cx) : ctx.rng.range(0, Math.PI * 2);
    const fan = c.abanico ?? 0.18;
    switch (c.patron) {
      case 'cercano':
        if (c.abanico !== undefined) for (let i = 0; i < total; i++) angles.push(toTarget + (total === 1 ? 0 : (i / (total - 1) - 0.5) * fan));
        else angles.push(toTarget + ctx.rng.range(-fan / 4, fan / 4));
        break;
      case 'azar':
        angles.push(ctx.rng.range(0, Math.PI * 2));
        break;
      case 'cuatro':
        for (let i = 0; i < 4; i++) angles.push((i * Math.PI) / 2);
        break;
      case 'diagonal':
        for (let i = 0; i < 4; i++) angles.push(Math.PI / 4 + (i * Math.PI) / 2);
        break;
      case 'ocho':
        for (let i = 0; i < 8; i++) angles.push((i * Math.PI) / 4);
        break;
      case 'circulo': {
        const k = Math.max(2, total);
        const o = ctx.rng.range(0, Math.PI * 2);
        for (let i = 0; i < k; i++) angles.push(o + (i * Math.PI * 2) / k);
        break;
      }
      case 'opuestos': {
        const a = this.volleyNo * 0.7 + ctx.rng.range(0, 0.4);
        angles.push(a, a + Math.PI);
        break;
      }
      case 'adelante': {
        const moving = Math.hypot(p.vx, p.vy) > 6;
        const a = moving ? Math.atan2(p.vy, p.vx) : p.facing >= 0 ? 0 : Math.PI;
        for (let i = 0; i < total; i++) angles.push(a + (total === 1 ? 0 : (i / (total - 1) - 0.5) * fan));
        break;
      }
    }
    this.volleyNo++;
    const speed = c.vel * Math.max(0.2, n.speed);
    const life = n.duration > 0 ? Math.min(3, n.duration) : (c.vida ?? 1.6);
    const left = c.rebota !== undefined ? 1 : Number.isFinite(n.pierce) ? Math.max(1, n.pierce) : 9999;
    for (const a of angles) {
      if (this.balas.length >= MAX_BALAS) break;
      this.balas.push({
        x: cx,
        y: cy,
        prevX: cx,
        prevY: cy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        t: 0,
        life,
        left,
        bounces: c.rebota !== undefined ? Math.max(c.rebota, Math.round(n.pierce) || c.rebota) : 0,
        lastHit: -1,
        damage: n.damage * (c.caminando && Math.hypot(p.vx, p.vy) > 6 ? c.caminando : 1),
        hit: new Set(),
      });
    }
    ctx.sfx.play('golpe', { pitch: 1.2 + (this.volleyNo % 3) * 0.15, gain: 0.45 });
  }

  render(alpha: number): void {
    const g = this.g;
    const c = this.cfg;
    g.clear();
    let used = 0;
    for (const b of this.balas) {
      const x = Math.round(b.prevX + (b.x - b.prevX) * alpha);
      const y = Math.round(b.prevY + (b.y - b.prevY) * alpha);
      const len = Math.hypot(b.vx, b.vy) || 1;
      const dx = b.vx / len;
      const dy = b.vy / len;
      const t = c.tam;
      if (c.aspecto === 'raya') {
        g.moveTo(x - dx * t, y - dy * t).lineTo(x + dx * t, y + dy * t).stroke({ width: 3, color: C(c.borde) });
        g.moveTo(x - dx * t, y - dy * t).lineTo(x + dx * t, y + dy * t).stroke({ width: 1, color: C(c.color) });
      } else if (c.aspecto === 'ala') {
        const shape = ala(c.color, c.borde, Math.floor(b.t * 10) % 2 === 0 ? 2 : -1);
        let s = this.alas[used];
        if (!s) {
          s = new Graphics(shape);
          this.alas.push(s);
          this.root.addChild(s);
        }
        used++;
        if (s.context !== shape) s.context = shape;
        s.position.set(x, y);
        s.visible = true;
      } else if (c.aspecto === 'hueso') {
        const o = Math.floor(b.t * 8) % 2;
        g.rect(x - t, y - 1 + o, t * 2, 2).fill(C(c.color));
        g.rect(x - t - 1, y - 2 + o, 2, 4).fill(C(c.color));
        g.rect(x + t - 1, y - 2 + o, 2, 4).fill(C(c.color));
      } else {
        g.circle(x, y, t + 1).fill(C(c.borde));
        g.circle(x, y, Math.max(1, t - 0.5)).fill(C(c.color));
      }
    }
    for (let i = used; i < this.alas.length; i++) (this.alas[i] as Graphics).visible = false;
    for (const s of this.estallidos) {
      const k = s.t / 0.25;
      g.circle(Math.round(s.x), Math.round(s.y), Math.round(s.r * (0.4 + 0.6 * k))).fill({ color: C(c.color), alpha: 0.35 * (1 - k) });
      g.circle(Math.round(s.x), Math.round(s.y), Math.round(s.r * (0.4 + 0.6 * k))).stroke({ width: 1, color: C(c.borde), alpha: 1 - k });
    }
  }
}

interface Zona {
  forma: ZonaCfg['forma'];
  x: number;
  y: number;
  ang: number;
  t: number;
  life: number;
  r: number;
  damage: number;
  hit: Set<number>;
}

export class ZonaDoc implements Weapon {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly cd = new Cooldown();
  private readonly near: number[] = [];
  private zonas: Zona[] = [];
  private queued = 0;
  private queueT = 0;
  private side = 1;

  readonly id: string;
  private readonly cfg: ZonaCfg;

  constructor(id: string, cfg: ZonaCfg) {
    this.id = id;
    this.cfg = cfg;
    this.root.addChild(this.g);
  }

  update(dt: number, ctx: RunContext): void {
    const p = ctx.player;
    const n = ctx.build.numbers(this.id, ctx.mods);
    if (!p.dead && this.queued <= 0 && this.cd.tick(dt, n.cooldown)) {
      this.queued = Math.max(1, n.count);
      this.queueT = 0;
    }
    this.queueT -= dt;
    while (this.queued > 0 && this.queueT <= 0 && !p.dead) {
      this.queued--;
      this.queueT += n.interval > 0 ? Math.max(0.1, n.interval) : 0.15;
      this.spawn(ctx, n);
    }
    for (const z of this.zonas) {
      z.t += dt;
      if (z.forma === 'aura') {
        z.x = p.x;
        z.y = p.y - 8;
      }
      this.strike(z, ctx);
    }
    this.zonas = this.zonas.filter((z) => z.t < z.life);
  }

  private spawn(ctx: RunContext, n: ReturnType<RunContext['build']['numbers']>): void {
    const p = ctx.player;
    const f = this.cfg.forma;
    const life = Math.max(0.25, n.duration || 0.3);
    const r = Math.max(8, n.area);
    const pick = (): { x: number; y: number } => {
      const e = ctx.enemies.nearest(p.x, p.y - 8, px(260), ctx.rng.int(0, 3));
      return e ? { x: e.x, y: e.y } : { x: p.x + ctx.rng.range(-90, 90), y: p.y + ctx.rng.range(-70, 70) };
    };
    let x = p.x;
    let y = p.y - 8;
    let ang = 0;
    if (this.cfg.azar) {
      x = p.x + ctx.rng.range(-130, 130);
      y = p.y + ctx.rng.range(-90, 90);
    } else if (f === 'columna' || f === 'rayo' || f === 'lineas') ({ x, y } = pick());
    if (f === 'arco') {
      const e = ctx.enemies.nearest(p.x, p.y - 8, px(200), 0);
      ang = (e ? Math.atan2(e.y - y, e.x - x) : p.facing >= 0 ? 0 : Math.PI) + (this.side < 0 ? Math.PI : 0);
      this.side = -this.side;
    }
    this.zonas.push({ forma: f, x, y, ang, t: 0, life: f === 'rayo' ? 0.2 : f === 'arco' ? 0.22 : f === 'aura' ? Math.max(0.35, life) : life, r, damage: n.damage, hit: new Set() });
    ctx.sfx.play('golpe', { pitch: f === 'rayo' ? 2 : 1, gain: 0.5 });
  }

  private strike(z: Zona, ctx: RunContext): void {
    const reach = z.forma === 'columna' ? 260 : z.forma === 'lineas' ? 200 : z.r;
    ctx.grid.query(z.x, z.y, reach + 16, this.near);
    const k = Math.min(1, z.t / z.life);
    for (const id of this.near) {
      if (z.hit.has(id)) continue;
      const e = ctx.enemies.get(id);
      if (!e?.active) continue;
      const dx = e.x - z.x;
      const dy = e.y - z.y;
      let inside = false;
      switch (z.forma) {
        case 'columna':
          inside = Math.abs(dx) <= z.r + e.radius && Math.abs(dy) <= 130;
          break;
        case 'lineas':
          inside = (Math.abs(dy) <= 4 + e.radius && Math.abs(dx) <= 110) || (Math.abs(dx) <= 4 + e.radius && Math.abs(dy) <= 110);
          break;
        case 'aura':
          inside = Math.hypot(dx, dy) <= z.r * (0.3 + 0.7 * k) + e.radius;
          break;
        case 'rayo':
          inside = Math.hypot(dx, dy) <= z.r + e.radius;
          break;
        case 'arco': {
          if (Math.hypot(dx, dy) > z.r + e.radius) break;
          let d = Math.atan2(dy, dx) - z.ang;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          inside = Math.abs(d) <= 1.15;
          break;
        }
      }
      if (!inside) continue;
      z.hit.add(id);
      ctx.enemies.hit(e, z.damage, z.x, z.y, 90, ctx, this.id);
      if (this.cfg.desarme && ctx.rng.chance(this.cfg.desarme)) e.damage = 0;
      if (this.cfg.frio) {
        e.slow = 0.5;
        e.slowTime = 1.5;
      }
    }
  }

  render(): void {
    const g = this.g;
    const c = this.cfg;
    g.clear();
    for (const z of this.zonas) {
      const k = Math.min(1, z.t / z.life);
      const fade = 1 - k * 0.7;
      const x = Math.round(z.x);
      const y = Math.round(z.y);
      switch (z.forma) {
        case 'columna':
          g.rect(x - z.r, y - 130, z.r * 2, 260).fill({ color: C(c.color), alpha: 0.35 * fade });
          g.rect(x - z.r, y - 130, 1, 260).fill({ color: C(c.borde), alpha: fade });
          g.rect(x + z.r - 1, y - 130, 1, 260).fill({ color: C(c.borde), alpha: fade });
          break;
        case 'lineas':
          g.rect(x - 110, y - 2, 220, 4).fill({ color: C(c.color), alpha: 0.8 * fade });
          g.rect(x - 2, y - 110, 4, 220).fill({ color: C(c.color), alpha: 0.8 * fade });
          g.rect(x - 110, y - 1, 220, 2).fill({ color: C(c.borde), alpha: fade });
          g.rect(x - 1, y - 110, 2, 220).fill({ color: C(c.borde), alpha: fade });
          break;
        case 'aura': {
          const r = Math.round(z.r * (0.3 + 0.7 * k));
          g.circle(x, y, r).fill({ color: C(c.color), alpha: 0.14 * fade });
          g.circle(x, y, r).stroke({ width: 2, color: C(c.borde), alpha: fade });
          break;
        }
        case 'rayo':
          g.rect(x - 1, y - 40, 3, 40).fill({ color: C(c.borde), alpha: fade });
          g.rect(x, y - 40, 1, 40).fill({ color: C(c.color), alpha: fade });
          g.circle(x, y, Math.round(z.r)).fill({ color: C(c.color), alpha: 0.4 * fade });
          break;
        case 'arco': {
          const r = Math.round(z.r * (0.6 + 0.4 * k));
          g.moveTo(x, y);
          g.arc(x, y, r, z.ang - 1.15, z.ang + 1.15).lineTo(x, y).fill({ color: C(c.color), alpha: 0.35 * fade });
          g.arc(x, y, r, z.ang - 1.15, z.ang + 1.15).stroke({ width: 2, color: C(c.borde), alpha: fade });
          break;
        }
      }
    }
  }
}

/** Escapulario: a charm that puts a shield on the dog every cooldown (the document's laurel). */
export class Escapulario implements Weapon {
  readonly id = 'escapulario';
  readonly root = new Container();
  private t = 0;

  update(dt: number, ctx: RunContext): void {
    const p = ctx.player;
    const n = ctx.build.numbers(this.id, ctx.mods);
    if (p.dead || p.shield) {
      this.t = 0;
      return;
    }
    this.t += dt;
    if (this.t >= Math.max(1, n.cooldown)) {
      this.t = 0;
      p.shield = true;
      ctx.sfx.play('cargaLista', { pitch: 1.6, gain: 0.5 });
    }
  }

  render(): void {}
}

/** What each weapon does, by id. */
export const CONFIG_DOC: Readonly<Record<string, DocCfg>> = {
  fiera: { kind: 'bala', patron: 'cuatro', aspecto: 'raya', color: 'o', borde: 'r', vel: 240, tam: 3 },
  gorrion: { kind: 'bala', patron: 'diagonal', aspecto: 'raya', color: 'y', borde: 'a', vel: 240, tam: 3 },
  palomaBlanca: { kind: 'bala', patron: 'circulo', aspecto: 'ala', color: 'W', borde: 'w', vel: 190, tam: 3 },
  alasDeJote: { kind: 'bala', patron: 'opuestos', aspecto: 'ala', color: 'k', borde: 'd', vel: 190, tam: 3 },
  animita: { kind: 'zona', forma: 'columna', color: 'y', borde: 'W' },
  caracu: { kind: 'bala', patron: 'azar', aspecto: 'hueso', color: 'W', borde: 'w', vel: 200, tam: 3, rebota: 5 },
  cuete: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 'r', borde: 'k', vel: 170, tam: 3, rebota: 1, explota: true },
  carretilla: { kind: 'bala', patron: 'azar', aspecto: 'punto', color: 'a', borde: 'd', vel: 150, tam: 5, rebota: 4 },
  polvoDeEstrellas: { kind: 'bala', patron: 'azar', aspecto: 'punto', color: 'y', borde: 'W', vel: 200, tam: 2, vida: 1.8, rapidoAlCaminar: true },
  cachureos: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 'v', borde: 'k', vel: 210, tam: 3, rebota: 4, abanico: 0.8 },
  escapulario: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 'y', borde: 'a', vel: 0, tam: 1 },
  puelche: { kind: 'bala', patron: 'adelante', aspecto: 'raya', color: 'W', borde: 'b', vel: 260, tam: 4, abanico: 0.5, caminando: 1.5 },
  palomaVandala: { kind: 'bala', patron: 'circulo', aspecto: 'ala', color: 'W', borde: 'k', vel: 190, tam: 3 },
  rayosDeLaFiera: { kind: 'bala', patron: 'ocho', aspecto: 'raya', color: 'W', borde: 'p', vel: 260, tam: 3 },
  torbellino: { kind: 'bala', patron: 'circulo', aspecto: 'raya', color: 'W', borde: 'b', vel: 240, tam: 4 },
  pescado: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 'o', borde: 'r', vel: 700, tam: 3 },
  jurelazo: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 's', borde: 'b', vel: 360, tam: 4 },
  merluzamoto: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 't', borde: 'b', vel: 360, tam: 5 },
  reinetaDivina: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 'y', borde: 'a', vel: 360, tam: 6 },
  congrioGigante: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 'p', borde: 'g', vel: 360, tam: 6 },
  pescaderiaInsuperable: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 'W', borde: 'k', vel: 360, tam: 6 },
  luminaria: { kind: 'zona', forma: 'rayo', color: 'y', borde: 'W', azar: true },
  sableDelRoto: { kind: 'zona', forma: 'arco', color: 'W', borde: 'y' },
  queltehues: { kind: 'bala', patron: 'circulo', aspecto: 'ala', color: 'W', borde: 'k', vel: 420, tam: 3, contra: true, vida: 1.4 },
  perdigones: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 'y', borde: 'k', vel: 320, tam: 2, abanico: 0.5 },
  luzMala: { kind: 'zona', forma: 'rayo', color: 'v', borde: 'W' },
  cuecaHelada: { kind: 'zona', forma: 'aura', color: 't', borde: 'W', frio: true },
  pachamama: { kind: 'zona', forma: 'aura', color: 'v', borde: 'a', desarme: 0.05 },
  neon: { kind: 'zona', forma: 'lineas', color: 'p', borde: 'W' },
  piedraDeLaMachi: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 's', borde: 'k', vel: 230, tam: 3 },
  lanzaDeToqui: { kind: 'bala', patron: 'cercano', aspecto: 'raya', color: 'W', borde: 'd', vel: 420, tam: 6 },
  conjuro: { kind: 'bala', patron: 'azar', aspecto: 'punto', color: 'g', borde: 'p', vel: 240, tam: 3 },
  fogon: { kind: 'bala', patron: 'cercano', aspecto: 'punto', color: 'o', borde: 'r', vel: 300, tam: 3, abanico: 1.0 },
};

export function makeDocWeapon(id: string): Weapon | undefined {
  if (id === 'escapulario') return new Escapulario();
  const cfg = CONFIG_DOC[id];
  if (!cfg) return undefined;
  return cfg.kind === 'bala' ? new BalaDoc(id, cfg) : new ZonaDoc(id, cfg);
}
