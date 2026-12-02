import { Container, Graphics } from 'pixi.js';
import { RELICS, type FairChallenge } from '../game/systems/fairChallenge.ts';
import type { RunContext } from '../game/context.ts';
import { PixelText } from './text.ts';
import { Button, FocusList, C, ditherOverlay, panel } from './widgets.ts';

/** Colour of the medal of each relic (just to tell them apart at a glance). */
const MEDAL: readonly string[] = ['y', 'p', 'o', 'c', 's', 'v'];

/**
 * The fair's reward: a dim veil, a title plaque and three side-by-side cards (medal, name, description).
 * Cards are real buttons, so touch, mouse, keys 1-3 and the gamepad all work.
 */
export class FairView {
  readonly root = new Container();
  readonly focus = new FocusList();
  private readonly progress = new PixelText('', { color: 'a', outline: 'k' });
  private readonly cards = new Container();
  private key = '';

  constructor() {
    this.root.addChild(this.progress, this.cards);
  }

  show(fair: FairChallenge, ctx: RunContext, width: number, height: number, choose: (id: number) => void): void {
    const offers = fair.choices;
    this.progress.text = offers.length ? '' : fair.progress(ctx.stats.kills, ctx.player.x, ctx.player.y, ctx.time);
    this.progress.position.set(Math.round((width - this.progress.width) / 2), 42);
    const key = offers.length ? width + ':' + height + ':' + offers.join(',') : '';
    if (key === this.key) return;
    this.key = key;
    this.cards.removeChildren().forEach(child => child.destroy({ children: true }));
    if (!offers.length) return;

    this.cards.addChild(ditherOverlay(width, height, 'k', 2));

    const gap = 8;
    const cw = Math.min(150, Math.floor((width - 24 - gap * (offers.length - 1)) / offers.length));
    const ch = 112;
    const total = cw * offers.length + gap * (offers.length - 1);
    const x0 = Math.round((width - total) / 2);
    const y0 = Math.round((height - ch) / 2) + 6;

    // Title plaque.
    const title = new PixelText('ELIGE UNA RELIQUIA', { color: 'a', outline: 'k' });
    const plaqueW = title.width + 24;
    const plaque = new Graphics();
    panel(plaque, 0, 0, plaqueW, 16, 'K', 'a', 'g', 'k');
    plaque.position.set(Math.round((width - plaqueW) / 2), y0 - 28);
    title.position.set(plaque.x + 12, plaque.y + Math.floor((16 - title.height) / 2));
    this.cards.addChild(plaque, title);

    const buttons: Button[] = [];
    offers.forEach((id, index) => {
      const relic = RELICS[id];
      if (!relic) return;
      const x = x0 + index * (cw + gap);
      const button = new Button('', cw, ch, () => choose(id), 'B', 'w');
      button.position.set(x, y0);
      this.cards.addChild(button);
      buttons.push(button);

      // Medal with the card number.
      const medal = new Graphics();
      const mx = x + Math.round(cw / 2);
      const my = y0 + 20;
      medal.circle(mx, my, 13).fill(C('k'));
      medal.circle(mx, my, 12).fill(C(MEDAL[id % MEDAL.length] ?? 'y'));
      medal.circle(mx, my, 8).fill(C('W'));
      medal.circle(mx, my - 1, 6).fill(C('a'));
      this.cards.addChild(medal);
      const num = new PixelText(String(index + 1), { color: 'k' });
      num.position.set(mx - Math.floor(num.width / 2), my - Math.floor(num.height / 2) - 1);
      this.cards.addChild(num);

      // Name, a thin divider, then the description.
      const name = new PixelText(relic.name.toUpperCase(), { maxWidth: cw - 12, color: 'y', outline: 'k' });
      name.position.set(x + Math.round((cw - Math.min(name.width, cw - 12)) / 2), y0 + 40);
      const rule = new Graphics();
      rule.rect(x + 12, y0 + 40 + name.height + 4, cw - 24, 1).fill(C('s'));
      const detail = new PixelText(relic.description, { maxWidth: cw - 14, color: 'W', outline: 'k' });
      detail.position.set(x + 7, y0 + 40 + name.height + 9);
      this.cards.addChild(name, rule, detail);
    });
    this.focus.set(buttons);
  }
}
