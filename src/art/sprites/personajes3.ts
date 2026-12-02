import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';
import { character, quad, stepLegs, wing, type Draw } from './personajes.ts';

/*
 * Fase 12 — eight more animals of Chile for the characters of the document that were still missing:
 * the coipo, the huiña, the quique, the zorro chilla and the ñandú on the ground, and the black-necked
 * swan, the tricahue and the barn owl in the air. Same 22×22 grid and the same poses as the others.
 */

/** A bird in flight, seen from the side (same recipe as the other flyers). */
export function fly(lift: number, look: { body: string; belly: string; wingC: string; patch: string | null; tip: string; tail: string; head: (p: Pix, cy: number) => void }): Frame {
  const p = new Pix(22, 22);
  const cy = 8;
  wing(p, 10, cy - 1, 9, lift, look.wingC, look.patch, look.tip);
  p.ellipse(10, cy + 1, 5, 2.4, look.body).ellipse(10, cy + 2, 3.5, 1, look.belly);
  p.rect(2, cy, 4, 2, look.tail);
  look.head(p, cy);
  return outlined(p.frame());
}

const eyes = (p: Pix, pose: { eye: string }, x: number, y: number, open = 'k'): void => {
  if (pose.eye === 'open') p.set(x, y, open);
  else if (pose.eye === 'closed') p.set(x, y, 'd');
  else p.set(x, y, 'r');
};

// ---- El Coipo: roedor de agua, rechoncho y pardo, dientes naranjos y cola fina ----
const coipo: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(12, 6, 15, 'n', 'd', 'd', 1);
  stepLegs(p, pose, L.far);
  p.rows(0, 13 + y, ['dd', '.dd', '..dd']);
  p.ellipse(9, 12 + y, 6.5, 4, 'n').ellipse(9, 14.4 + y, 5, 1.3, 'a');
  p.disc(15, 10 + y, 3.3, 'n').ellipse(18, 11.5 + y, 2, 1.6, 'a').disc(14, 7 + y, 1.1, 'd');
  p.set(19, 13 + y, 'o').set(20, 13 + y, 'W').set(19, 11 + y, 'k');
  eyes(p, pose, 16, 9 + y);
  if (pose.mouth) p.rect(18, 13 + y, 2, 1, 'R');
  stepLegs(p, pose, L.near);
  return p;
};

// ---- La Huiña: gatito montés de pelo dorado con manchas negras, orejas puntudas y cola larga ----
const huina: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(14, 6, 15, 'a', 'A', 'y', 1);
  stepLegs(p, pose, L.far);
  p.rows(0, 8 + y, ['.......aa', '......aa', '.....aK', '....aa']);
  p.ellipse(9, 13 + y, 6, 3, 'a').ellipse(9, 15 + y, 4.5, 1, 'y');
  for (const [x, yy] of [[5, 12], [8, 11], [11, 12], [7, 14], [10, 14]] as const) p.set(x, yy + y, 'K');
  p.disc(15, 9 + y, 3, 'a').ellipse(17.5, 10.5 + y, 1.8, 1.2, 'y');
  p.rows(13, 5 + y, ['a.a', 'aaa']).set(13, 5 + y, 'k').set(15, 5 + y, 'k');
  p.set(19, 10 + y, 'p').set(14, 8 + y, 'K');
  eyes(p, pose, 16, 8 + y, 'V');
  if (pose.mouth) p.rect(17, 12 + y, 2, 1, 'R');
  stepLegs(p, pose, L.near);
  return p;
};

// ---- El Quique: hurón del sur, largo y bajito, gris oscuro con una cinta blanca sobre los ojos ----
const quique: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(15, 5, 16, 'k', 'K', 'k', 1);
  stepLegs(p, pose, L.far);
  p.rows(0, 12 + y, ['KK', '.KK', '..KK']);
  p.ellipse(9, 13.5 + y, 7.5, 2.6, 'G').rect(3, 11 + y, 12, 1, 'W');
  p.disc(16, 11 + y, 2.6, 'G').rect(13, 9 + y, 6, 1, 'W').ellipse(18.8, 12 + y, 1.6, 1.2, 'k');
  p.disc(14, 9 + y, 1, 'k');
  eyes(p, pose, 17, 11 + y);
  if (pose.mouth) p.rect(18, 13 + y, 2, 1, 'R');
  stepLegs(p, pose, L.near);
  return p;
};

// ---- El Zorro chilla: gris plateado con las orejas y el cuello rojizos, cola peluda de punta oscura ----
const chilla: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(14, 6, 15, 'G', 'k', 'k', 1);
  stepLegs(p, pose, L.far);
  p.rows(0, 10 + y, ['..GGG', '.GGGGG', 'GGGGGG', '.GGGGk', '..GGk']);
  p.ellipse(9, 13 + y, 6, 3, 'G').ellipse(9, 14.8 + y, 4, 1, 'w');
  p.rect(13, 8 + y, 3, 4, 'o');
  p.disc(16, 9 + y, 2.8, 'G').ellipse(19, 10.5 + y, 2, 1.2, 'w').set(21, 10 + y, 'k');
  p.rows(14, 4 + y, ['o.o', 'ooo']).set(14, 4 + y, 'k').set(16, 4 + y, 'k');
  eyes(p, pose, 17, 8 + y);
  if (pose.mouth) p.rect(18, 11 + y, 3, 1, 'R');
  stepLegs(p, pose, L.near);
  return p;
};

// ---- El Ñandú: el avestruz de la pampa, pardo gris, cuello largo y patas altas ----
const nandu: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(11, 7, 15, 'w', 'G', 'w', 1);
  stepLegs(p, pose, L.far);
  p.ellipse(9, 11 + y, 6.5, 3.8, 'C').ellipse(8, 9.6 + y, 5, 1.4, 'l').ellipse(9, 13.4 + y, 4, 1, 'w');
  p.rect(14, 3 + y, 2, 8, 'C').rect(15, 6 + y, 1, 4, 'l');
  p.disc(15.5, 2.5 + y, 1.8, 'C').rect(17, 2 + y, 3, 1, 'o');
  eyes(p, pose, 16, 2 + y);
  if (pose.mouth) p.set(18, 3 + y, 'R');
  stepLegs(p, pose, L.near);
  return p;
};

// ---- Birds: standing poses, and the wings for the flights ----
export const bird = (body: string, belly: string, wingC: string, head: (p: Pix, y: number, eye: string) => void): Draw => (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const lie = pose.legs === 'lie';
  p.ellipse(9, 11 + y, 5.5, 3.6, body).ellipse(10, 13 + y, 3.5, 1.4, belly);
  p.rect(2, 11 + y, 4, 2, wingC).rect(5, 9 + y, 6, 2, wingC);
  head(p, y, pose.eye);
  if (!lie) {
    const s = swing3(pose);
    p.rect(8 + s, 15 + y, 1, 4, 'o').rect(11 - s, 15 + y, 1, 4, 'o').rect(7 + s, 19 + y, 3, 1, 'o').rect(10 - s, 19 + y, 3, 1, 'o');
  }
  return p;
};
const swing3 = (pose: { legs: string }): number => (pose.legs === 'a' ? -1 : pose.legs === 'b' ? 1 : 0);
export const eye = (p: Pix, state: string, x: number, y: number): void => {
  if (state === 'open') p.set(x, y, 'k');
  else if (state === 'closed') p.set(x, y, 'd');
  else p.set(x, y, 'r');
};

const cisne = bird('W', 'w', 'W', (p, y, e) => {
  p.rect(13, 3 + y, 2, 8, 'k').disc(14, 2.5 + y, 1.8, 'k').rect(15, 2 + y, 3, 1, 'r');
  p.set(15, 3 + y, 'W');
  eye(p, e, 14, 2 + y);
  p.set(14, 2 + y, e === 'open' ? 'W' : 'k');
});
const tricahue = bird('v', 'r', 'v', (p, y, e) => {
  p.rect(12, 6 + y, 3, 5, 'v').disc(14.5, 5 + y, 2.6, 'v').rect(14, 6 + y, 1, 1, 'W').rows(16, 4 + y, ['WW', 'Wd', '.d']);
  p.rect(10, 8 + y, 2, 2, 'b');
  eye(p, e, 15, 4 + y);
});
const lechuza = bird('l', 'W', 'a', (p, y, e) => {
  p.rect(11, 5 + y, 4, 5, 'l').disc(14, 4.5 + y, 3, 'W').disc(14, 4.5 + y, 2, 'w').set(13, 2 + y, 'a').set(16, 2 + y, 'a');
  p.set(15, 6 + y, 'o').set(15, 7 + y, 'o');
  eye(p, e, 13, 4 + y);
  p.set(16, 4 + y, e === 'open' ? 'k' : 'd');
});

const flyCisne = (lift: number): Frame => fly(lift, { body: 'W', belly: 'w', wingC: 'W', patch: null, tip: 'w', tail: 'W', head: (p, cy) => { p.rect(13, cy - 1, 5, 1, 'k').disc(18.5, cy - 1, 1.3, 'k').rect(19, cy - 1, 2, 1, 'r'); } });
const flyTricahue = (lift: number): Frame => fly(lift, { body: 'v', belly: 'r', wingC: 'v', patch: 'b', tip: 'G', tail: 'v', head: (p, cy) => { p.disc(15, cy, 2.2, 'v').rect(16, cy + 1, 2, 2, 'W').set(15, cy - 1, 'k'); } });
const flyLechuza = (lift: number): Frame => fly(lift, { body: 'l', belly: 'W', wingC: 'a', patch: 'W', tip: 'd', tail: 'a', head: (p, cy) => { p.disc(15, cy, 2.6, 'W').set(14, cy - 1, 'k').set(16, cy - 1, 'k').set(15, cy + 1, 'o'); } });
export const flights = (f: (lift: number) => Frame) => () => ({ trotar: { fps: 11, frames: [f(2), f(0.4), f(-1.2), f(0.4)] } });

export const personajesSprites3: SpriteDef[] = [
  character('coipo', coipo),
  character('huina', huina),
  character('quique', quique),
  character('chilla', chilla),
  character('nanduPj', nandu),
  character('cisne', cisne, flights(flyCisne)),
  character('tricahue', tricahue, flights(flyTricahue)),
  character('lechuza', lechuza, flights(flyLechuza)),
];
