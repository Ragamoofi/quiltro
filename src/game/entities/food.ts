import { Container, Sprite } from 'pixi.js';
import { XP_COMP_EXP } from '../../data/oleadas.ts';
import { anim, frameAt, type Anim } from '../../art/assets.ts';
import { Rng } from '../../core/rng.ts';
import { guardarSobre, quedanHoy, sortearSobre, type SobreFuente, type SobreKind } from '../../meta/album.ts';
import { FOOD, PICKUPS, px , wallGrowth } from '../../data/balance.ts';
import { PLAYER_BASE } from '../../data/personajes.ts';
import { t } from '../../i18n/index.ts';
import type { RunContext } from '../context.ts';

export type PickupKind = 'sopaipilla' | 'completo' | 'chorrillana' | 'mote' | 'silbido' | 'temblor' | 'caja' | 'cajaDorada' | 'sobre' | 'sobreDorado';

const XP: Partial<Record<PickupKind, number>> = {
  sopaipilla: FOOD.sopaipilla.xp,
  completo: FOOD.completo.xp,
  chorrillana: FOOD.chorrillana.xp,
};

/** World px: further than this from the dog, food on the floor is banked. */
const FORGET_FOOD = 700;

const LOOK: Record<PickupKind, { sprite: string; anim: string }> = {
  sopaipilla: { sprite: 'sopaipilla', anim: 'brillo' },
  completo: { sprite: 'completo', anim: 'brillo' },
  chorrillana: { sprite: 'chorrillana', anim: 'brillo' },
  mote: { sprite: 'mote', anim: 'brillo' },
  silbido: { sprite: 'silbido', anim: 'brillo' },
  temblor: { sprite: 'temblor', anim: 'brillo' },
  caja: { sprite: 'caja', anim: 'normal' },
  cajaDorada: { sprite: 'caja', anim: 'dorada' },
  sobre: { sprite: 'sobre', anim: 'normal' },
  sobreDorado: { sprite: 'sobre', anim: 'dorado' },
};

const SOBRE_PIEZA: Readonly<Record<SobreKind, PickupKind>> = { normal: 'sobre', dorado: 'sobreDorado' };

export interface Piece {
  active: boolean;
  kind: PickupKind;
  xp: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  t: number;
  pulled: boolean;
  age: number;
  sprite: Sprite;
}

/**
 * Everything on the floor: food (pulled in by the dog's nose, gives XP),
 * rare items (touch to use) and the Caja del Almacén. Past 300 pieces new
 * food merges into an existing one (GDD).
 */
export class Food {
  readonly root = new Container();
  private readonly pool: Piece[] = [];
  private readonly anims: Record<PickupKind, Anim>;
  private foodCount = 0;
  /** Sobres para el álbum recogidos en este viaje. */
  readonly sobres: Record<SobreKind, number> = { normal: 0, dorado: 0 };
  /** Se apaga en las pruebas (bot, depuración). */
  sobresActivos = false;
  /** Azar aparte para los sobres: no puede mover la semilla del viaje. */
  private readonly suerte = new Rng((Math.random() * 2 ** 32) >>> 0);
  /** Experience of food left far behind (it comes back in the next pieces). */
  private bank = 0;
  /** The single piece that keeps the overflow once the floor is full. */
  private reserve: Piece | undefined;
  /** Mate: fractions of life earned from food, paid out in whole points. */
  private healDebt = 0;

  constructor(capacity = 520) {
    this.anims = Object.fromEntries(
      Object.entries(LOOK).map(([k, v]) => [k, anim(v.sprite, v.anim)]),
    ) as Record<PickupKind, Anim>;
    for (let i = 0; i < capacity; i++) {
      const sprite = new Sprite();
      sprite.anchor.set(0.5);
      sprite.visible = false;
      this.root.addChild(sprite);
      this.pool.push({ active: false, kind: 'sopaipilla', xp: 0, x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, t: 0, pulled: false, age: 0, sprite });
    }
  }

  /** Al caer un enemigo: con mucha suerte deja un sobre del álbum. */
  sortearSobre(fuente: SobreFuente, x: number, y: number, ctx: RunContext): void {
    if (!this.sobresActivos || ctx.debug.invincible) return;
    const kind = sortearSobre(fuente);
    if (!kind) return;
    const enElSuelo = this.pool.filter((p) => p.active && p.kind === SOBRE_PIEZA[kind]).length;
    if (quedanHoy(kind, enElSuelo) <= 0) return;
    this.drop(SOBRE_PIEZA[kind], x - 8, y, ctx);
    ctx.sfx.play('moneda', { pitch: 1.4 });
    ctx.banner(t(kind === 'dorado' ? 'album.cayoDorado' : 'album.cayo'), 'a', t('album.recogelo'));
  }

  private recogerSobre(kind: SobreKind, x: number, y: number, ctx: RunContext): void {
    if (!guardarSobre(kind)) return;
    this.sobres[kind]++;
    ctx.particles.burst(this.suerte, x, y, 14, ['W', 'y', 'a'], 80, 0.5);
    ctx.sfx.play('cargaLista', { pitch: 1.3 });
    ctx.banner(t(kind === 'dorado' ? 'album.tuyoDorado' : 'album.tuyo'), 'a', t('album.teEspera'));
  }

  drop(kind: PickupKind, x: number, y: number, ctx: RunContext, value?: number): void {
    let xp = value ?? XP[kind] ?? 0;
    let isReserve = false;
    // Food forgotten far away comes back in the next pieces (never lost).
    if (xp > 0 && this.bank > 0) {
      const extra = Math.min(this.bank, 40);
      this.bank -= extra;
      xp += extra;
    }
    // Too much food on the floor: join the nearest piece close to where this one falls. It used to
    // join the first piece of the list, which could be a screen away, so the enemies near the dog
    // seemed to stop dropping anything.
    if (xp > 0 && this.foodCount >= FOOD.mergeAbove) {
      // The document's rule: with 400 pieces on the floor no more fall; all new experience piles up
      // in one single big piece (the "red gem"), which is created next to where this one dropped.
      if (this.reserve?.active && this.reserve.kind === 'chorrillana') {
        this.reserve.xp += xp;
        return;
      }
      const far = this.pool.some((it) => !it.active) ? undefined : this.farthestPiece(ctx);
      if (far) {
        xp += far.xp;
        this.release(far);
      }
      kind = 'chorrillana';
      isReserve = true;
    }
    let p = this.pool.find((it) => !it.active);
    if (!p && xp > 0) {
      // No room left: the piece furthest from the dog makes room and gives its experience to this one.
      const far = this.farthestPiece(ctx);
      if (far) {
        xp += far.xp;
        this.release(far);
        p = far;
      }
    }
    if (!p) return;
    const rng = kind === 'sobre' || kind === 'sobreDorado' ? this.suerte : ctx.rng;
    const a = rng.range(0, Math.PI * 2);
    const pop = xp > 0 ? 18 : 10;
    if (isReserve) this.reserve = p;
    p.active = true;
    p.kind = kind;
    p.xp = xp;
    p.x = p.prevX = x;
    p.y = p.prevY = y;
    p.vx = Math.cos(a) * pop;
    p.vy = Math.sin(a) * pop;
    p.t = rng.range(0, 1);
    p.pulled = false;
    p.age = 0;
    p.sprite.visible = true;
    p.sprite.zIndex = xp > 0 ? 0 : 1;
    if (xp > 0) this.foodCount++;
  }

  update(dt: number, ctx: RunContext): void {
    const pl = ctx.player;
    const radius = px(PLAYER_BASE.pickupRadius) * ctx.mods.pickupMult;
    const drag = Math.exp(-dt / 0.08);
    for (const p of this.pool) {
      if (!p.active) continue;
      p.prevX = p.x;
      p.prevY = p.y;
      p.t += dt;
      p.age += dt;
      const dx = pl.x - p.x;
      const dy = pl.y - 8 - p.y;
      const d = Math.hypot(dx, dy);
      // Food left a long way behind is banked (it reappears in the next drops) so it never clogs the floor.
      if (p.xp > 0 && !p.pulled && d > FORGET_FOOD && p.t > 10) {
        this.bank += p.xp;
        this.release(p);
        continue;
      }
      if (p.xp > 0 && !pl.dead && (p.pulled || d < radius)) {
        p.pulled = true;
        // Accelerate toward the nose; always faster than the dog.
        const speed = Math.min(420, 60 + p.t * 600);
        p.vx += ((dx / (d || 1)) * speed - p.vx) * 0.35;
        p.vy += ((dy / (d || 1)) * speed - p.vy) * 0.35;
        if (d < 7) {
          this.collect(p, ctx);
          continue;
        }
      } else {
        p.vx *= drag;
        p.vy *= drag;
        if (p.xp === 0 && !pl.dead && d < 12) {
          this.use(p, ctx);
          continue;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if ((p.kind === 'sobre' || p.kind === 'sobreDorado') && this.suerte.chance(dt * 9)) {
        const oro = p.kind === 'sobreDorado';
        ctx.particles.burst(this.suerte, p.x + this.suerte.range(-9, 9), p.y + this.suerte.range(-14, 4), 1, oro ? ['W', 'y', 'a'] : ['W', 'i', 's'], 14, 0.6);
      }
    }
  }

  private release(p: Piece): void {
    p.active = false;
    p.sprite.visible = false;
    if (p.xp > 0) this.foodCount--;
  }

  private collect(p: Piece, ctx: RunContext): void {
    this.release(p);
    ctx.stats.food += 1;
    ctx.progress.wallet += 1;
    if (ctx.mods.foodHeal > 0) {
      this.healDebt += ctx.mods.foodHeal;
      if (this.healDebt >= 1) {
        const whole = Math.floor(this.healDebt);
        this.healDebt -= whole;
        ctx.player.heal(whole, ctx);
      }
    }
    ctx.progress.xp += p.xp * (ctx.mods.xpMult + wallGrowth(ctx.progress.level)) * ctx.comp ** XP_COMP_EXP;
    ctx.sfx.pickup();
    ctx.particles.burst(ctx.rng, p.x, p.y, 3, ['y', 'W', 'a'], 30, 0.2);
  }

  /** Rare items and boxes act on touch. */
  private use(p: Piece, ctx: RunContext): void {
    this.release(p);
    if (p.kind === 'sobre' || p.kind === 'sobreDorado') {
      this.recogerSobre(p.kind === 'sobre' ? 'normal' : 'dorado', p.x, p.y, ctx);
      return;
    }
    ctx.particles.burst(ctx.rng, p.x, p.y, 8, ['W', 'y', 'a'], 60, 0.3);
    switch (p.kind) {
      case 'mote':
        ctx.player.heal(PICKUPS.moteConHuesillo.heal, ctx);
        ctx.sfx.play('cargaLista');
        break;
      case 'silbido':
        this.pullAll();
        ctx.sfx.play('cargaLista', { pitch: 1.5 });
        break;
      case 'temblor':
        ctx.enemies.quake(ctx);
        ctx.shake.add(1);
        ctx.sfx.play('puf', { pitch: 0.3, gain: 2 });
        ctx.banner(t('ui.temblor'), 'w');
        break;
      case 'caja':
      case 'cajaDorada':
        ctx.openCaja(p.kind === 'cajaDorada');
        break;
      default:
        break;
    }
  }

  private farthestPiece(ctx: RunContext): Piece | undefined {
    let best: Piece | undefined;
    let bd = -1;
    for (const p of this.pool) {
      if (!p.active || p.xp === 0 || p.pulled) continue;
      const d = (p.x - ctx.player.x) ** 2 + (p.y - ctx.player.y) ** 2;
      if (d > bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }

  /** Nearest food piece on the floor (not already flying to the dog), for the gaviota. */
  /** Chests and healing motes lying around: the HUD points at them from the edge of the screen. */
  beacons(): Piece[] {
    return this.pool.filter((p) => p.active && !p.pulled && (p.kind === 'caja' || p.kind === 'cajaDorada' || p.kind === 'mote' || p.kind === 'sobre' || p.kind === 'sobreDorado'));
  }

  nearestFood(x: number, y: number, maxDist: number): Piece | undefined {
    let best: Piece | undefined;
    let bd = maxDist * maxDist;
    for (const p of this.pool) {
      if (!p.active || p.xp === 0 || p.pulled) continue;
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }

  /** Removes a piece (eaten by a gaviota) and returns its XP. */
  take(p: Piece): number {
    if (!p.active) return 0;
    const xp = p.xp;
    this.release(p);
    return xp;
  }

  /** Drops food worth `xp` in total as the biggest pieces that fit (stolen food, boss rain). */
  dropValue(xp: number, x: number, y: number, ctx: RunContext, spread = 6): void {
    let left = Math.round(xp);
    let guard = 0;
    while (left > 0 && guard++ < 40) {
      const kind: PickupKind = left >= FOOD.chorrillana.xp ? 'chorrillana' : left >= FOOD.completo.xp ? 'completo' : 'sopaipilla';
      left -= XP[kind] ?? 1;
      this.drop(kind, x + ctx.rng.range(-spread, spread), y + ctx.rng.range(-spread, spread), ctx);
    }
  }

  /** Silbido de la vecina: every piece of food flies to the dog. */
  pullAll(): void {
    for (const p of this.pool) if (p.active && p.xp > 0) p.pulled = true;
  }

  render(alpha: number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      const a = this.anims[p.kind];
      const tex = a.textures[frameAt(a, p.t)];
      if (tex) p.sprite.texture = tex;
      // Items bob 1 px so they read as "pick me up".
      const bob = p.xp === 0 ? (Math.floor(p.t * 3) % 2 === 0 ? -1 : 0) : 0;
      // Chests and motes grow in with a little overshoot instead of appearing at once.
      const grow = p.xp === 0 && p.age < 0.3 ? Math.min(1, p.age / 0.22) * (1 + Math.sin(Math.min(1, p.age / 0.3) * Math.PI) * 0.25) : 1;
      p.sprite.scale.set(grow);
      p.sprite.alpha = Math.min(1, 0.2 + p.age / 0.2);
      p.sprite.position.set(
        Math.round(p.prevX + (p.x - p.prevX) * alpha),
        Math.round(p.prevY + (p.y - p.prevY) * alpha) + bob,
      );
    }
  }
}
