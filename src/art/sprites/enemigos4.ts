import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';

/*
 * Fase 12: los enemigos del Norte que pedía el documento y no teníamos.
 *  - Añañuca: la flor del desierto florido, que cierra el paso en muros.
 *  - Momia Chinchorro: vendas, máscara oscura y paso lento.
 *  - Copao carnívoro: un cactus del Norte que muerde.
 *  - La Pelada: la Muerte, con manto negro y guadaña.
 */
const enemy = (name: string, anim: string, fps: number, frames: Frame[], anchorY: number): SpriteDef => ({
  name,
  group: 'enemigos',
  width: frames[0]?.[0]?.length ?? 0,
  height: frames[0]?.length ?? 0,
  anchor: { x: 0.5, y: anchorY },
  flash: true,
  elite: true,
  animations: { [anim]: { fps, frames } },
});

const ananuca = (sway: number): Frame => {
  const p = new Pix(14, 14);
  p.rect(6, 7, 2, 6, 'v');
  p.ellipse(4, 11, 2.4, 1.2, 'v').ellipse(10, 10, 2.4, 1.2, 'v');
  // Five red petals around a yellow heart.
  const x = 7 + sway;
  p.ellipse(x, 2.2, 1.8, 2, 'r').ellipse(x - 3.4, 4.4, 2.2, 1.6, 'r').ellipse(x + 3.4, 4.4, 2.2, 1.6, 'r');
  p.ellipse(x - 2, 7, 1.7, 1.7, 'p').ellipse(x + 2, 7, 1.7, 1.7, 'p');
  p.ellipse(x, 4.8, 1.7, 1.5, 'y').set(x - 1, 4, 'k').set(x + 1, 4, 'k');
  return outlined(p.frame());
};

const momia = (step: boolean): Frame => {
  const p = new Pix(14, 20);
  // Black clay mask with red hair strands.
  p.ellipse(7, 4, 3.6, 3.8, 'K').rect(4, 0, 7, 2, 'd').set(5, 4, 'W').set(9, 4, 'W').rect(6, 6, 3, 1, 'k');
  // Wrapped body: pale bands over darker ones.
  p.rect(4, 8, 7, 8, 'o');
  for (const y of [9, 11, 13]) p.rect(4, y, 7, 1, 'd');
  // Arms reaching forward.
  p.rect(10, 9, 4, 2, 'o').set(13, 11, 'o').rect(2, 9, 2, 5, 'o');
  p.rect(4, 16, 2, step ? 4 : 3, 'o').rect(9, 16, 2, step ? 3 : 4, 'o');
  return outlined(p.frame());
};

const copao = (bite: boolean): Frame => {
  const p = new Pix(24, 24);
  p.ellipse(12, 15, 7, 8, 'v');
  p.ellipse(3.5, 12, 2.4, 5, 'v').ellipse(20.5, 11, 2.4, 5, 'v').rect(4, 15, 4, 3, 'v').rect(16, 14, 4, 3, 'v');
  for (const [x, y] of [[8, 10], [15, 9], [10, 20], [16, 19], [3, 9], [21, 8], [7, 17]] as const) p.set(x, y, 'W');
  // A wide mouth that opens and closes, and a fruit on top.
  const h = bite ? 5 : 2;
  p.ellipse(12, 15, 5, h, 'k');
  for (const x of [9, 12, 15]) p.set(x, 15 - h + 1, 'W').set(x, 15 + h - 1, 'W');
  p.set(9, 9, 'y').set(15, 11, 'y').ellipse(12, 5, 2.5, 2.2, 'r').set(12, 3, 'p');
  return outlined(p.frame());
};

const pelada = (sway: boolean): Frame => {
  const p = new Pix(26, 30);
  // Scythe behind her.
  p.rect(21, 3, 2, 25, 'd').rect(12, 2, 11, 2, 'G').rect(10, 3, 5, 1, 'w').set(10, 4, 'w');
  // Black cloak that widens and flutters.
  p.ellipse(11, 8, 7, 7, 'k');
  for (let y = 10; y < 28; y++) {
    const half = 5 + Math.floor((y - 10) / 4);
    p.rect(11 - half, y, half * 2 + 1, 1, 'k');
  }
  for (let x = 2; x < 20; x += 4) p.rect(x + (sway ? 2 : 0), 28, 2, 2, 'k');
  // Skull with red eyes, and a bony hand on the handle.
  p.ellipse(11, 9, 4.2, 4.4, 'W').rect(9, 12, 5, 3, 'W');
  p.rect(8, 8, 2, 2, 'k').rect(12, 8, 2, 2, 'k').set(9, 8, 'r').set(13, 8, 'r').set(11, 11, 'k');
  for (const x of [10, 12]) p.set(x, 13, 'k');
  p.rect(19, 17, 4, 2, 'w');
  return outlined(p.frame());
};

export const enemigosDesierto: SpriteDef[] = [
  enemy('ananuca', 'mecerse', 3, [ananuca(0), ananuca(1)], 0.85),
  enemy('momia', 'caminar', 5, [momia(false), momia(true)], 0.9),
  enemy('copao', 'morder', 4, [copao(false), copao(true)], 0.85),
  enemy('pelada', 'flotar', 4, [pelada(false), pelada(true)], 0.9),
];
