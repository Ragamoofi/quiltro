import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { anim } from '../art/assets.ts';
import { MAX_WEAPONS } from '../data/armas.ts';
import { MAX_TRAITS } from '../data/rasgos.ts';
import type { Build } from '../game/build.ts';
import { PILARES, PILLAR_POINTS, pillarTier } from '../data/pilares.ts';
import { formatNumber, t } from '../i18n/index.ts';
import { PixelText } from './text.ts';
import { drawChile } from './chileMap.ts';
import { Button, C } from './widgets.ts';

const ACTION = { w: 92, h: 36 } as const;

export interface HudState {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  xpNext: number;
  km: number;
  city: string;
  seconds: number;
  kills: number;
  /** Lucas the trip is worth so far (estimate: km, kills, bosses and cards). */
  lucas: number;
  /** Food picked up this trip. */
  food: number;
  /** Seconds the level lasts (0 = no limit): the centre then shows the time left, not the kilometres. */
  limit?: number;
}

/**
 * HUD (GDD "HUD"): thin gold XP bar across the top with the level, health bar
 * with the bone, km and city in the centre, time + kills + pause on the
 * right, weapon and trait icons bottom-left with level dots, and the floating
 * joystick on touch screens. Takes at most ~12 % of the screen.
 */
export class Hud {
  readonly root = new Container();
  private readonly g = new Graphics();
  private readonly bone = new Sprite();
  private readonly levelText = new PixelText('NV 1', { color: 'w', outline: 'k' });
  private readonly kmText = new PixelText('0 KM', { color: 'w', outline: 'k' }, 2);
  private readonly cityText = new PixelText('', { color: 'a', outline: 'k' });
  private readonly timeText = new PixelText('0:00', { color: 'w', outline: 'k' });
  private readonly killText = new PixelText('0', { color: 'w', outline: 'k' });
  private readonly killIcon = new Sprite();
  private readonly lucasText = new PixelText('0', { color: 'a', outline: 'k' });
  private readonly foodText = new PixelText('0', { color: 'w', outline: 'k' });
  private readonly foodIcon = new Sprite();
  /** Fase 11.9: one line per pillar with points (name, points and a star per bonus). */
  private readonly pillarTexts: PixelText[] = [];
  private pillarKey = '';
  private readonly icons = new Container();
  private readonly iconDots = new Graphics();
  private readonly pause: Button;
  /** Phone: the big button that does what E does on the keyboard, only while there is something at hand. */
  private readonly action: Button;
  private actionText = '';
  private readonly bossName = new PixelText(' ', { color: 'w', outline: 'k' });
  private readonly map = new Graphics();
  private kmToY: (km: number) => number = () => 0;
  private mapBottom = 0;
  private width = 480;
  private height = 270;
  private buildKey = '';
  private touchPause = false;

  constructor(onPause: () => void, onAction: () => void = () => {}) {
    const boneTex = anim('hueso', 'icono').textures[0];
    if (boneTex) this.bone.texture = boneTex;
    const killTex = anim('zancudo', 'volar').textures[0];
    if (killTex) this.killIcon.texture = killTex;
    const foodTex = anim('sopaipilla', 'brillo').textures[0];
    if (foodTex) this.foodIcon.texture = foodTex;
    this.pause = new Button('II', 14, 12, onPause, 'K', 'w');
    // El botón se ve chico pero se puede tocar con el dedo alrededor.
    this.pause.hitArea = new Rectangle(-14, -8, 34, 32);
    this.action = new Button(' ', ACTION.w, ACTION.h, onAction, 'a', 'k');
    this.action.bigText = true;
    this.action.highlight = true;
    this.action.visible = false;
    this.root.addChild(
      this.map,
      this.g,
      this.bone,
      this.levelText,
      this.kmText,
      this.cityText,
      this.timeText,
      this.killText,
      this.killIcon,
      this.lucasText,
      this.foodText,
      this.foodIcon,
      this.iconDots,
      this.icons,
      this.pause,
      this.bossName,
      this.action,
    );
  }

  /** Shows (text) or hides ('') the action button, on the side of the free thumb. */
  setAction(text: string, left: boolean): void {
    this.action.visible = text !== '';
    if (!text) return;
    if (text !== this.actionText) {
      this.actionText = text;
      this.action.setText(text);
    }
    this.action.position.set(left ? 18 : this.width - ACTION.w - 26, Math.round(this.height * 0.76) - Math.round(ACTION.h / 2));
  }

  /** Is this point (game pixels) on a button? Then the touch is not for the joystick or the ¡GUAU!. */
  buttonAt(x: number, y: number): boolean {
    const a = this.action;
    if (a.visible && x >= a.x - 4 && x <= a.x + ACTION.w + 4 && y >= a.y - 4 && y <= a.y + ACTION.h + 6) return true;
    return x >= this.pause.x - 12 && y <= this.pause.y + 26;
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
    this.buildKey = '';
    this.map.clear();
    const top = 34;
    const height = Math.max(60, Math.min(150, h - 90));
    this.kmToY = drawChile(this.map, w - 11, top, height, 3);
    this.mapBottom = top + height;
  }

  render(
    s: HudState,
    build: Build,
    stick: { ox: number; oy: number; x: number; y: number } | null,
    boss: { name: string; ratio: number; intro: number } | null = null,
    pointer: { x: number; y: number; angle: number } | null = null,
    extra: { km: number; antartica: boolean; touch: boolean } | null = null,
    flechas: readonly { x: number; y: number; angle: number; color: string; near: number }[] = [],
  ): void {
    const g = this.g;
    g.clear();
    const w = this.width;
    if (extra) {
      // Mini map of Chile on the right edge with the dog's dot travelling south.
      const y = extra.antartica ? this.mapBottom + 4 : this.kmToY(extra.km);
      const x = w - 10;
      g.rect(x - 2, y - 1, 4, 3).fill(C('k'));
      g.rect(x - 1, y, 2, 1).fill(C(Math.floor(s.seconds * 3) % 2 === 0 ? 'W' : 'c'));
    }
    if (pointer) {
      // Small gold arrow at the screen edge.
      const { x, y, angle } = pointer;
      const tip = { x: x + Math.cos(angle) * 6, y: y + Math.sin(angle) * 6 };
      const l = { x: x + Math.cos(angle + 2.5) * 5, y: y + Math.sin(angle + 2.5) * 5 };
      const r = { x: x + Math.cos(angle - 2.5) * 5, y: y + Math.sin(angle - 2.5) * 5 };
      g.poly([Math.round(tip.x), Math.round(tip.y), Math.round(l.x), Math.round(l.y), Math.round(r.x), Math.round(r.y)])
        .fill(C('a'))
        .stroke({ width: 1, color: C('k') });
    }

    // Arrows toward chests (and a healing mote when hurt) that are out of view: bigger when closer, pulsing.
    for (const f of flechas) {
      const pulse = 0.8 + 0.2 * Math.sin(s.seconds * 6);
      const size = Math.round((8 + f.near * 5) * pulse);
      const tip = { x: f.x + Math.cos(f.angle) * size, y: f.y + Math.sin(f.angle) * size };
      const l = { x: f.x + Math.cos(f.angle + 2.4) * size, y: f.y + Math.sin(f.angle + 2.4) * size };
      const r = { x: f.x + Math.cos(f.angle - 2.4) * size, y: f.y + Math.sin(f.angle - 2.4) * size };
      const pts = [Math.round(tip.x), Math.round(tip.y), Math.round(l.x), Math.round(l.y), Math.round(r.x), Math.round(r.y)];
      g.poly(pts).fill(C('k')).stroke({ width: 3, color: C('k') });
      g.poly(pts).fill(C(f.color)).stroke({ width: 1, color: C('k') });
      g.circle(Math.round(f.x - Math.cos(f.angle) * 2), Math.round(f.y - Math.sin(f.angle) * 2), 2).fill(C('W'));
    }

    // Boss bar along the bottom; it fills up during the 2 s intro.
    this.bossName.visible = !!boss;
    if (boss) {
      const bw = Math.min(260, w - 60);
      const bx = Math.round((w - bw) / 2);
      const by = this.height - 12;
      const shown = boss.intro > 0 ? Math.min(boss.ratio, 1 - boss.intro / 2) : boss.ratio;
      g.rect(bx - 1, by - 1, bw + 2, 7).fill(C('k'));
      g.rect(bx, by, bw, 5).fill(C('R'));
      g.rect(bx, by, Math.round(bw * Math.max(0, shown)), 5).fill(C('r'));
      g.rect(bx, by, Math.round(bw * Math.max(0, shown)), 1).fill(C('p'));
      this.bossName.text = boss.name;
      this.bossName.position.set(Math.round((w - this.bossName.width) / 2), by - this.bossName.height - 1);
    }

    // XP bar: full width, 3 px gold.
    const fill = Math.round((w - 2) * Math.min(1, s.xp / Math.max(1, s.xpNext)));
    g.rect(0, 0, w, 5).fill(C('k'));
    g.rect(1, 1, w - 2, 3).fill(C('K'));
    if (fill > 0) {
      g.rect(1, 1, fill, 3).fill(C('a'));
      g.rect(1, 1, fill, 1).fill(C('y'));
    }
    this.levelText.text = t('ui.nivelCorto', { n: s.level });
    this.levelText.position.set(2, 7);

    // Health bar under the level.
    const hx = 15;
    const hy = 18;
    const hw = Math.min(70, Math.floor(w * 0.18));
    const hf = Math.max(0, Math.round((hw * s.hp) / s.maxHp));
    this.bone.position.set(3, hy - 1);
    g.rect(hx - 1, hy - 1, hw + 2, 5).fill(C('k'));
    g.rect(hx, hy, hw, 3).fill(C('K'));
    if (hf > 0) {
      g.rect(hx, hy, hf, 3).fill(C('r'));
      g.rect(hx, hy, hf, 1).fill(C('p'));
    }

    // Km and city, centre top.
    const left = s.limit ? Math.max(0, s.limit - s.seconds) : -1;
    this.kmText.text = left >= 0 ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : `${formatNumber(s.km)} KM`;
    this.kmText.position.set(Math.round((w - this.kmText.width) / 2), 7);
    this.cityText.text = s.city;
    this.cityText.position.set(Math.round((w - this.cityText.width) / 2), 7 + this.kmText.height + 1);

    // Time, kills and pause, top right.
    const touch = extra?.touch === true;
    if (touch !== this.touchPause) {
      this.touchPause = touch;
      this.pause.resize(touch ? 22 : 14, touch ? 18 : 12);
      this.pause.hitArea = new Rectangle(-12, -8, (touch ? 22 : 14) + 16, (touch ? 18 : 12) + 16);
    }
    const right = touch ? 28 : 20;
    this.pause.position.set(w - right + 3, 7);
    this.timeText.text = `${Math.floor(s.seconds / 60)}:${String(Math.floor(s.seconds % 60)).padStart(2, '0')}`;
    this.timeText.position.set(w - right - this.timeText.width, 9);
    this.killText.text = formatNumber(s.kills);
    this.killText.position.set(w - right - this.killText.width, 19);
    this.killIcon.position.set(w - right - 14 - this.killText.width, 16);
    // Lucas of the trip: a gold coin with a dark stripe and the running total.
    this.lucasText.text = formatNumber(s.lucas);
    this.lucasText.position.set(w - right - this.lucasText.width, 29);
    const cx = w - right - 6 - this.lucasText.width;
    g.circle(cx, 32, 4).fill(C('a')).stroke({ width: 1, color: C('k') });
    g.rect(cx - 2, 30, 1, 3).fill(C('y'));
    // Food picked up this trip, under the health bar.
    this.foodText.text = formatNumber(s.food);
    this.foodText.position.set(15, 27);
    this.foodIcon.position.set(3, 25);
    this.renderPillars(build);

    this.renderBuild(build);

    if (stick) {
      g.circle(Math.round(stick.ox), Math.round(stick.oy), 16).stroke({ width: 1, color: C('w') });
      g.circle(Math.round(stick.x), Math.round(stick.y), 6).fill(C('w'));
      g.circle(Math.round(stick.x), Math.round(stick.y), 6).stroke({ width: 1, color: C('k') });
    }
  }

  /** Under the food: the pillars that have points, in their colour, with a star for each bonus reached. */
  private renderPillars(build: Build): void {
    const rows = PILARES.map((pl) => ({ pl, pts: build.pillarPoints(pl.id) })).filter((r) => r.pts > 0);
    const key = rows.map((r) => `${r.pl.id}${r.pts}`).join();
    if (key === this.pillarKey) return;
    this.pillarKey = key;
    for (const tx of this.pillarTexts) tx.destroy();
    this.pillarTexts.length = 0;
    rows.forEach((r, i) => {
      const tier = pillarTier(r.pts);
      const tx = new PixelText(`${t(`${r.pl.i18n}.nombre`)} ${r.pts}/${PILLAR_POINTS[1]}${'*'.repeat(tier)}`, { color: tier > 0 ? r.pl.color : 'G', outline: 'k' });
      tx.position.set(3, 38 + i * 9);
      this.root.addChild(tx);
      this.pillarTexts.push(tx);
    });
  }

  /**
   * Left side, under the health bar: two tidy columns of slots, weapons on the left and passives on
   * the right. Each slot is a small framed square with the icon and the level in the corner; a gold
   * frame and a star mean the weapon evolved, and empty slots show what room is left.
   * Rebuilt only when something changes.
   */
  private renderBuild(build: Build): void {
    const weapons = build.weapons.map((wp) => ({ id: wp.def.id, level: wp.level, max: wp.def.maxLevel, evolved: build.evolved.has(wp.def.id) }));
    const traits = build.traits.map((tr) => ({ id: tr.def.id, level: tr.level, max: tr.def.maxLevel, evolved: false }));
    const key = [...weapons, ...traits].map((i) => `${i.id}${i.level}${i.evolved ? 'e' : ''}`).join();
    if (key === this.buildKey) return;
    this.buildKey = key;
    this.icons.removeChildren().forEach((c) => c.destroy());
    const d = this.iconDots;
    d.clear();
    const SLOT = 21;
    const top = 40;
    const slot = (col: number, row: number, it: { id: string; level: number; max: number; evolved: boolean } | null): void => {
      const x = 3 + col * (SLOT + 2);
      const y = top + row * (SLOT + 2);
      // Frame: ink outline, dark fill; gold for an evolved weapon, lavender otherwise, dashed when empty.
      d.rect(x, y, SLOT, SLOT).fill(C('k'));
      d.rect(x + 1, y + 1, SLOT - 2, SLOT - 2).fill(C(it ? (it.evolved ? 'A' : 'g') : 'K'));
      d.rect(x + 2, y + 2, SLOT - 4, SLOT - 4).fill(C(it ? 'K' : 'k'));
      if (!it) return;
      const sp = new Sprite(anim('icono', it.id).textures[0]);
      sp.position.set(x + 2, y + 2);
      this.icons.addChild(sp);
      const maxed = it.level >= it.max;
      const tag = new PixelText(maxed ? '*' : String(it.level), { color: maxed || it.evolved ? 'a' : 'w', outline: 'k' });
      tag.position.set(x + SLOT - tag.width - 1, y + SLOT - tag.height - 1);
      this.icons.addChild(tag);
      if (it.evolved) {
        // A little gold star on the top right corner.
        d.rect(x + SLOT - 5, y + 1, 4, 4).fill(C('k'));
        d.rect(x + SLOT - 4, y + 2, 2, 2).fill(C('a'));
      }
    };
    // En una pantalla chica las casillas vacías tapan el juego: se muestran solo las ocupadas.
    const compact = this.width < 340 || this.height < 320;
    for (let i = 0; i < (compact ? weapons.length : MAX_WEAPONS + 1); i++) slot(0, i, weapons[i] ?? null);
    for (let i = 0; i < (compact ? traits.length : MAX_TRAITS); i++) slot(1, i, traits[i] ?? null);
  }
}
