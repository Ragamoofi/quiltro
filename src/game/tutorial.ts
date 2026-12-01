import { Container, Graphics, Sprite } from 'pixi.js';
import { anim, frameAt, type Anim } from '../art/assets.ts';
import { t } from '../i18n/index.ts';
import { PixelText } from '../ui/text.ts';
import { Button, C, panel } from '../ui/widgets.ts';
import { FOOD } from '../data/balance.ts';
import type { RunContext } from './context.ts';

type TipId = 'mover' | 'volantines' | 'comida' | 'cartas' | 'guau' | 'lucas' | 'objetos' | 'rutas' | 'desafio' | 'evolucion';

export interface TutorialHooks {
  seen: readonly string[];
  enabled: boolean;
  touch: boolean;
  markSeen(id: string): void;
  spawnRing(): void;
  clearInput(): void;
}
  /** Paused reading panels. Tips are saved only after explicit confirmation. */
export class Tutorial {
  readonly root = new Container();
  private readonly hooks: TutorialHooks;
  private readonly done = new Set<string>();
  private current: TipId | null = null;


  private text: PixelText | null = null;
  private readonly hand: Sprite;
  private readonly handAnim: Anim;
  private readonly keys = new Container();
  private readonly g = new Graphics();
  private time = 0;
  private w = 480;
  private h = 270;
  /** True while the harmless ring of the ¡GUAU! lesson is on. */
  guauLesson = false;

  constructor(hooks: TutorialHooks) {
    this.hooks = hooks;
    for (const id of hooks.seen) this.done.add(id);
    this.handAnim = anim('mano', 'tocar');
    this.hand = new Sprite(this.handAnim.textures[0]);
    this.hand.visible = false;
    this.root.addChild(this.g, this.keys, this.hand);
    this.root.visible = false;
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    if (this.current) this.show(this.current, 0);
  }

  /** Should the first level-up card glow? */
  get glowFirstCard(): boolean {
    return this.wants('cartas');
  }

  cardsShown(): void {
    if (this.wants('cartas')) this.show('cartas', 0);
  }

  private wants(id: TipId): boolean {
    return this.hooks.enabled && !this.done.has(id);
  }

  show(id: TipId, _seconds = 0): void {
    if (!this.wants(id)) return;
    if (this.current && this.current !== id) return;
    this.current = id;
    this.root.visible = true;
    this.hooks.clearInput();
    this.text?.destroy();
    const msg = { mover: 'tutorial.muevete', volantines: 'tutorial.volantines', comida: 'tutorial.comida', cartas: 'tutorial.cartas', guau: 'tutorial.guau', lucas: 'tutorial.lucas', objetos: 'tutorial.objetos', rutas: 'tutorial.rutas', desafio: 'tutorial.desafio', evolucion: 'tutorial.evolucion' }[id];
    this.text = new PixelText(t(msg), { color: 'w', outline: 'k', maxWidth: Math.min(336, this.w - 48), align: 'center' }, 1);
    this.root.addChild(this.text);
    this.buildKeys(id);
    this.nextButton?.destroy();
    this.nextButton = new Button('Entendido - Continuar', 210, 24, () => this.confirm());
    this.root.addChild(this.nextButton);
  }

  private nextButton: Button | null = null;
  get blocking(): boolean { return this.current !== null; }
  confirm(): void {
    if (!this.current) return;
    this.finish(this.current);
    this.root.visible = false;
    this.hooks.clearInput();
  }

  private finish(id: TipId): void {
    this.done.add(id);
    this.hooks.markSeen(id);
    if (this.current === id) {
      this.current = null;
      this.text?.destroy();
      this.text = null;
      this.keys.removeChildren().forEach((c) => c.destroy());
      this.hand.visible = false;
    }
  }

  /** Keyboard keys or the touch zones to illustrate the tip. */
  private buildKeys(id: TipId): void {
    this.keys.removeChildren().forEach((c) => c.destroy());
    this.buildIcons(id);
    if (this.hooks.touch) return;
    const key = (label: string, x: number, y: number, wide = 1): void => {
      const k = new Sprite(anim('tecla', 'arriba').textures[0]);
      k.scale.set(wide, 1);
      k.position.set(x, y);
      const l = new PixelText(label, { color: 'k', outline: null });
      l.position.set(x + Math.round((13 * wide - l.width) / 2), y + 3);
      this.keys.addChild(k, l);
    };
    if (id === 'mover') {
      key('W', 14, 0);
      key('A', 0, 14);
      key('S', 14, 14);
      key('D', 28, 14);
    } else if (id === 'guau') {
      key('ESPACIO', 0, 0, 4);
    }
  }

  /** Little pictures that go with a tip: the three foods and what each is worth, or the coin. */
  private buildIcons(id: TipId): void {
    const row = (items: { sprite: string; anim: string; label: string }[]): void => {
      items.forEach((it, i) => {
        const sp = new Sprite(anim(it.sprite, it.anim).textures[0]);
        sp.anchor.set(0, 0.5);
        sp.position.set(i * 62, 5);
        const l = new PixelText(it.label, { color: 'a', outline: 'k' });
        l.position.set(i * 62 + 11, 2);
        this.keys.addChild(sp, l);
      });
    };
    if (id === 'comida') {
      row([
        { sprite: 'sopaipilla', anim: 'brillo', label: t('tutorial.xp', { n: FOOD.sopaipilla.xp }) },
        { sprite: 'completo', anim: 'brillo', label: t('tutorial.xp', { n: FOOD.completo.xp }) },
        { sprite: 'chorrillana', anim: 'brillo', label: t('tutorial.xp', { n: FOOD.chorrillana.xp }) },
      ]);
    } else if (id === 'objetos') {
      row([
        { sprite: 'mote', anim: 'brillo', label: t('tutorial.vida') },
        { sprite: 'caja', anim: 'normal', label: t('tutorial.cajaCorto') },
        { sprite: 'silbido', anim: 'brillo', label: t('tutorial.imanCorto') },
      ]);
    }
  }

  update(dt: number, ctx: RunContext): void {
    this.time += dt;
    if (ctx.player.dead) return;
    if (!this.hooks.enabled) return;
    if (this.current === null) {
      if (this.wants('mover') && ctx.time < 20) this.show('mover', 999);
      else if (this.wants('volantines') && ctx.time > 5 && ctx.time < 30) this.show('volantines', 3.5);
      else if (this.wants('comida') && ctx.stats.food > 0) this.show('comida', 7);
      else if (this.wants('lucas') && !this.wants('comida') && ctx.time > 40) this.show('lucas', 7);
      else if (this.wants('objetos') && !this.wants('lucas') && ctx.time > 90) this.show('objetos', 7);
      else if (this.wants('evolucion') && ctx.progress.level >= 4) this.show('evolucion');
      else if (this.wants('guau') && ctx.time > 60) {
        this.show('guau', 999);
        this.guauLesson = true;

      }
    }
  }

  render(): void {
    const g = this.g;
    g.clear();
    if (!this.current) return;
    const width = Math.min(360, this.w - 20);
    const height = (this.text?.height ?? 30) + 100;
    const top = Math.max(4, Math.round((this.h - height) / 2));
    g.rect(0, 0, this.w, this.h).fill({ color: 0x000000, alpha: 0.75 });
    g.eventMode = 'static';
    panel(g, (this.w - width) / 2, top, width, height, 'k');
    const y = top + 16;
    this.nextButton?.position.set((this.w - 210) / 2, top + height - 32);
    if (this.text) this.text.position.set(Math.round((this.w - this.text.width) / 2), y);
    const ty = y + (this.text?.height ?? 14) + 6;
    // Keys centred under the text, the hand pressing them.
    if (this.keys.children.length > 0) {
      this.keys.position.set(Math.round((this.w - this.keys.width) / 2), ty);
    }
    const tex = this.handAnim.textures[frameAt(this.handAnim, this.time)];
    if (tex) this.hand.texture = tex;
    this.hand.visible = this.current === 'mover' || this.current === 'guau';
    if (this.hooks.touch) {
      // Touch: circle on the left half (joystick) or the right half (hold button).
      const cx = this.current === 'guau' ? Math.round(this.w * 0.8) : Math.round(this.w * 0.2);
      const cy = Math.round(this.h * 0.8);
      const pulse = 12 + Math.round(Math.sin(this.time * 5) * 2);
      if (this.hand.visible) g.circle(cx, cy, pulse).stroke({ width: 2, color: C('w') });
      this.hand.position.set(cx + (this.current === 'mover' ? Math.round(Math.sin(this.time * 3) * 8) : 0), cy - 2);
    } else {
      this.hand.position.set(this.keys.x + this.keys.width / 2, ty + 6);
    }
  }
}
