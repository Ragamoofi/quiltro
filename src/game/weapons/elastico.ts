import { Container, Graphics } from 'pixi.js';
import { px } from '../../data/balance.ts';
import { C } from '../../ui/widgets.ts';
import type { RunContext } from '../context.ts';
import { Cooldown, type Weapon } from './weapon.ts';

const SPEED = 260;
const LIFE = 1.4;

interface Shot {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  t: number;
  /** Enemies it can still go through (counting the next hit). */
  left: number;
  damage: number;
  readonly hit: Set<number>;
}

/**
 * Elástico: rubber bands shot one after another at the nearest enemy; each one stops after the
 * enemies it can pierce (the document's magic wand). Al tiro (evolution): it hardly rests.
 */
export class Elastico implements Weapon {
  readonly id = 'elastico';
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly cd = new Cooldown();
  private readonly near: number[] = [];
  private shots: Shot[] = [];
  private queued = 0;
  private queueT = 0;

  constructor() {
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
      this.queueT += n.interval || 0.1;
      const e = ctx.enemies.nearest(p.x, p.y - 8, px(300), 0);
      if (!e) continue;
      const a = Math.atan2(e.y - (p.y - 8), e.x - p.x);
      const speed = px(SPEED) * (n.speed || 1);
      this.shots.push({ x: p.x, y: p.y - 8, prevX: p.x, prevY: p.y - 8, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 0, left: n.pierce, damage: n.damage, hit: new Set() });
      ctx.sfx.play('golpe', { pitch: 1.4, gain: 0.5 });
    }
    for (const s of this.shots) {
      s.prevX = s.x;
      s.prevY = s.y;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.t += dt;
      ctx.grid.query(s.x, s.y, 16, this.near);
      for (const id of this.near) {
        if (s.left <= 0) break;
        const e = ctx.enemies.get(id);
        if (!e?.active || s.hit.has(id)) continue;
        if ((e.x - s.x) ** 2 + (e.y - s.y) ** 2 > (4 + e.radius) ** 2) continue;
        s.hit.add(id);
        s.left--;
        ctx.enemies.hit(e, s.damage, s.prevX, s.prevY, 100, ctx, this.id);
      }
    }
    this.shots = this.shots.filter((s) => s.left > 0 && s.t < LIFE);
  }

  render(alpha: number): void {
    const g = this.g;
    g.clear();
    for (const s of this.shots) {
      const x = Math.round(s.prevX + (s.x - s.prevX) * alpha);
      const y = Math.round(s.prevY + (s.y - s.prevY) * alpha);
      const len = Math.hypot(s.vx, s.vy) || 1;
      const dx = Math.round((s.vx / len) * 4);
      const dy = Math.round((s.vy / len) * 4);
      g.moveTo(x - dx, y - dy).lineTo(x + dx, y + dy).stroke({ width: 4, color: C('k') });
      g.moveTo(x - dx, y - dy).lineTo(x + dx, y + dy).stroke({ width: 2, color: C('p') });
      g.rect(x + dx - 1, y + dy - 1, 2, 2).fill(C('y'));
    }
  }
}
