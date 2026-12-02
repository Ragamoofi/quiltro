import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';

/*
 * Fase 12 — more enemies with a drawing of their own: the stray dog of Santiago, the fighting rooster of
 * the port, the crab, the culpeo fox, the huemul and the Patagonian penguin. Two frames each.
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

// ---- Perro callejero: pelaje caramelo y sucio, orejas caídas, dientes a la vista ----
const perro = (step: boolean): Frame => {
  const p = new Pix(26, 18);
  p.rows(0, 4, ['cc', '.cc', '..cc']);
  const a = step ? 1 : 0;
  p.rect(5, 12, 2, 5 + a, 'C').rect(9, 12, 2, 6 - a, 'C').rect(15, 12, 2, 5 + a, 'C').rect(19, 12, 2, 6 - a, 'C');
  p.rect(5, 16 + a, 3, 1, 'k').rect(9, 17 - a, 3, 1, 'k').rect(15, 16 + a, 3, 1, 'k').rect(19, 17 - a, 3, 1, 'k');
  p.ellipse(12, 9, 9, 4.6, 'c').ellipse(12, 12, 7, 1.6, 'l').rect(7, 5, 6, 1, 'C').rect(14, 6, 3, 2, 'C');
  p.ellipse(20.5, 6.5, 4.2, 4, 'c').rect(23, 7, 4, 3, 'l').rect(26, 7, 1, 1, 'k');
  p.rect(18, 2, 2, 4, 'C').rect(22, 2, 2, 3, 'C').set(21, 5, 'k').set(22, 5, 'W');
  p.rect(23, 10, 3, 1, 'r').set(24, 11, 'W').set(26, 11, 'W');
  return outlined(p.frame());
};

// ---- Gallo de pelea: cresta roja, plumas verdes y cobrizas, espolones ----
const gallo = (step: boolean): Frame => {
  const p = new Pix(22, 24);
  // Tail plumes.
  p.rows(0, 2, ['..v', '.vV', 'vvV', 'vV', 'vv']).rows(2, 7, ['vv', '.vv']);
  p.ellipse(10, 13, 7, 6, 'o').ellipse(10, 15, 5, 3, 'a').rect(6, 10, 7, 2, 'O').rect(4, 12, 3, 4, 'd');
  // Neck, head, comb, wattle and beak.
  p.rect(14, 5, 4, 8, 'o').ellipse(16.5, 5, 3, 3.2, 'o').rows(14, 0, ['r.r', 'rrr']).rect(16, 8, 3, 3, 'r').rect(18, 5, 3, 2, 'y');
  p.set(17, 4, 'k').set(17, 3, 'W');
  // Legs with spurs.
  const a = step ? 1 : 0;
  p.rect(8, 18, 1, 5, 'y').rect(12, 18, 1, 5 - a, 'y').rect(6 - a, 22, 4, 1, 'y').rect(11, 22 - a, 4, 1, 'y').set(7, 20, 'W');
  return outlined(p.frame());
};

// ---- Jaiba brava: caparazón rojo, tenazas en alto, ojos en tallos ----
const jaiba = (snap: boolean): Frame => {
  const p = new Pix(24, 16);
  const c = snap ? 2 : 0;
  // Pincers raised, opening and closing.
  p.rect(1, 3 - c, 4, 5, 'R').rect(0, 1 - c, 3, 3, 'r').rect(3, 1 - c, 3, 2, 'r').set(2, 2 - c, 'k');
  p.rect(19, 3 - c, 4, 5, 'R').rect(21, 1 - c, 3, 3, 'r').rect(18, 1 - c, 3, 2, 'r').set(21, 2 - c, 'k');
  p.rect(4, 7, 3, 2, 'R').rect(17, 7, 3, 2, 'R');
  // Shell.
  p.ellipse(12, 10, 8, 4.5, 'r').ellipse(12, 11, 6, 2.5, 'p').rect(7, 8, 10, 1, 'R');
  p.set(9, 11, 'R').set(12, 12, 'R').set(15, 11, 'R');
  // Eyes on stalks.
  p.rect(9, 4, 1, 3, 'R').rect(14, 4, 1, 3, 'R').disc(9.5, 4, 1.3, 'W').disc(14.5, 4, 1.3, 'W').set(9, 4, 'k').set(14, 4, 'k');
  // Legs.
  for (const x of [6, 9, 15, 18]) p.rect(x, 14, 1, 2, 'R');
  return outlined(p.frame());
};

// ---- Zorro culpeo: gris con las patas y el cuello rojizos, hocico fino, cola peluda ----
const zorro = (step: boolean): Frame => {
  const p = new Pix(28, 18);
  p.rows(0, 5, ['..GG', '.GGGG', 'GGGGG', '.GGGk', '..Gk']);
  const a = step ? 1 : 0;
  p.rect(8, 12, 2, 5 + a, 'o').rect(12, 12, 2, 6 - a, 'o').rect(18, 12, 2, 5 + a, 'o').rect(22, 12, 2, 6 - a, 'o');
  p.rect(8, 16 + a, 3, 1, 'k').rect(12, 17 - a, 3, 1, 'k').rect(18, 16 + a, 3, 1, 'k').rect(22, 17 - a, 3, 1, 'k');
  p.ellipse(14, 10, 9, 4.2, 'G').ellipse(14, 12.5, 7, 1.6, 'w').rect(8, 7, 9, 1, 'g');
  p.rect(20, 5, 3, 6, 'o').ellipse(24, 7, 3.4, 3, 'G').ellipse(27, 9, 2.4, 1.6, 'w').set(28, 9, 'k');
  p.rect(22, 1, 2, 4, 'o').rect(25, 2, 2, 3, 'o').set(23, 2, 'k').set(24, 7, 'k').set(25, 7, 'W');
  return outlined(p.frame());
};

// ---- Huemul bravo: pardo grisáceo, cara con antifaz negro en V, astas en horqueta ----
const huemul = (step: boolean): Frame => {
  const p = new Pix(30, 28);
  p.rect(2, 12, 2, 4, 'w');
  const a = step ? 1 : 0;
  p.rect(7, 17, 2, 10 + a, 'd').rect(11, 17, 2, 11 - a, 'd').rect(19, 17, 2, 10 + a, 'd').rect(23, 17, 2, 11 - a, 'd');
  p.rect(7, 27 + a, 3, 1, 'k').rect(11, 27 - a + 0, 3, 1, 'k').rect(19, 27 + a, 3, 1, 'k').rect(23, 27 - a + 0, 3, 1, 'k');
  p.ellipse(15, 14, 10, 5.2, 'C').ellipse(15, 17, 8, 1.8, 'l').rect(9, 10, 12, 1, 'O');
  p.rect(22, 6, 4, 9, 'C').ellipse(26, 5, 3.6, 3.4, 'C').rect(27, 5, 4, 3, 'd').rect(26, 8, 3, 1, 'w').rect(24, 3, 2, 1, 'k').set(27, 4, 'k').set(28, 5, 'k');
  p.ellipse(22, 2, 2, 1.6, 'C').set(22, 2, 'p');
  // Antlers: forked.
  p.rows(23, 0, ['n..n', 'n..n.n', '.nn.n', '..nn']);
  p.rect(27, 1, 1, 3, 'n').set(28, 0, 'n');
  return outlined(p.frame());
};

// ---- Pingüino bravo: lomo negro, panza blanca, pico y patas anaranjados ----
const pinguino = (waddle: boolean): Frame => {
  const p = new Pix(16, 22);
  const t = waddle ? 1 : 0;
  p.ellipse(8, 11, 6, 8, 'k').ellipse(8, 12.5, 4, 6, 'W').ellipse(8, 5.5, 4.2, 4, 'k');
  p.ellipse(8, 6, 2.8, 2.2, 'W').rect(6, 5, 1, 1, 'k').rect(9, 5, 1, 1, 'k').rect(7, 7, 3, 1, 'o').set(8, 8, 'o').set(6, 5, 'W');
  p.rect(1 - t, 10, 2, 6, 'k').rect(13 + t, 10, 2, 6, 'k');
  p.rect(5 + t, 19, 3, 2, 'o').rect(9 - t, 19, 3, 2, 'o');
  p.rect(7, 1, 2, 1, 'y').set(8, 2, 'y');
  return outlined(p.frame());
};

export const enemigosFauna: SpriteDef[] = [
  enemy('perro', 'correr', 8, [perro(false), perro(true)], 0.95),
  enemy('gallo', 'correr', 8, [gallo(false), gallo(true)], 0.95),
  enemy('jaiba', 'correr', 6, [jaiba(false), jaiba(true)], 0.9),
  enemy('zorroEnemigo', 'correr', 8, [zorro(false), zorro(true)], 0.95),
  enemy('huemulEnemigo', 'caminar', 5, [huemul(false), huemul(true)], 0.96),
  enemy('pinguinoEnemigo', 'caminar', 5, [pinguino(false), pinguino(true)], 0.95),
];
