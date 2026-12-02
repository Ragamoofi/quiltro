import { Pix } from '../draw.ts';
import { type SpriteDef } from '../types.ts';
import { character, quad, stepLegs, type Draw } from './personajes.ts';
import { bird, eye, flights, fly } from './personajes3.ts';

/*
 * Fase 12 — seven secret characters, small animals of Chile that open with feats instead of lucas:
 * the chucao, the picaflor, the sapito de Darwin, the lagartija, the loica, the colo-colo and the
 * cernícalo. Same 22×22 grid and the same poses as the rest.
 */

const swing = (pose: { legs: string }): number => (pose.legs === 'a' ? -1 : pose.legs === 'b' ? 1 : 0);

// ---- El Chucao: pajarito del bosque, pardo, garganta anaranjada, colita parada ----
const chucao = bird('C', 'o', 'd', (p, y, e) => {
  p.rect(12, 7 + y, 3, 4, 'C').disc(14, 6 + y, 2.6, 'C').rect(16, 6 + y, 2, 1, 'k').rect(13, 8 + y, 3, 2, 'o');
  p.rect(12, 4 + y, 3, 1, 'w');
  eye(p, e, 14, 5 + y);
  p.rect(0, 8 + y, 3, 2, 'd').set(0, 7 + y, 'd');
});

// ---- La Loica: pecho rojo vivo, lomo gris pardo, ceja blanca ----
const loica = bird('G', 'r', 'g', (p, y, e) => {
  p.rect(12, 7 + y, 3, 4, 'r').disc(14, 6 + y, 2.6, 'G').rect(16, 6 + y, 2, 1, 'k').rect(12, 4 + y, 4, 1, 'w');
  p.rect(12, 8 + y, 4, 3, 'r').rect(11, 9 + y, 1, 2, 'R');
  eye(p, e, 14, 5 + y);
});

// ---- El Colo-colo: gallo-culebra del mito, cresta roja, cola de serpiente verde ----
const colocolo = bird('d', 'a', 'O', (p, y, e) => {
  p.rect(12, 5 + y, 3, 6, 'd').disc(14, 4 + y, 2.6, 'd').rect(16, 4 + y, 3, 1, 'y').rect(16, 5 + y, 2, 1, 'o');
  p.rows(12, 0 + y, ['r.r', 'rrr']).rect(13, 7 + y, 3, 3, 'r');
  eye(p, e, 15, 4 + y);
  // Snake tail with a forked tongue.
  p.rows(0, 10 + y, ['vv', '.vv', '..vV', '...vv']).set(0, 9 + y, 'r').set(1, 9 + y, 'r');
});

// ---- El Sapito de Darwin: verde y pardo, cara de hoja, salta y se queda quieto ----
const sapito: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const lie = pose.legs === 'lie';
  const up = pose.legs === 'tuck' || pose.legs === 'a' || pose.legs === 'b' ? -2 : 0;
  p.ellipse(10, 13 + y + up, 6.5, 4.2, 'v').ellipse(10, 15 + y + up, 4.5, 1.8, 'V');
  p.rect(6, 11 + y + up, 8, 1, 'f').rect(8, 12 + y + up, 4, 1, 'F');
  // Pointed, leaf-like snout and bulging eyes.
  p.ellipse(15, 12 + y + up, 4, 3.2, 'v').rows(17, 13 + y + up, ['vv', 'V']);
  p.disc(14, 9 + y + up, 1.8, 'V').disc(17, 9.4 + y + up, 1.8, 'V');
  if (pose.eye === 'open') p.set(14, 9 + y + up, 'k').set(17, 9 + y + up, 'k');
  else if (pose.eye === 'closed') p.rect(13, 9 + y + up, 2, 1, 'f').rect(16, 9 + y + up, 2, 1, 'f');
  else p.set(14, 9 + y + up, 'r').set(17, 9 + y + up, 'r');
  if (pose.mouth) p.rect(16, 14 + y + up, 4, 1, 'R');
  if (!lie) {
    // Folded back legs and little front hands.
    p.rect(3, 15 + y + up, 6, 3, 'f').rect(2, 17 + y + up, 4, 2, 'F').rect(12, 16 + y + up, 2, 3 + (swing(pose) > 0 ? 0 : 1), 'v');
    p.rect(15, 16 + y + up, 2, 3, 'v').set(13, 19 + y + up, 'V').set(16, 19 + y + up, 'V');
  }
  return p;
};

// ---- La Lagartija: verde con rayas claras, larga y baja, cola fina ----
const lagartija: Draw = (pose) => {
  const p = new Pix(22, 22);
  const y = pose.dy;
  const L = quad(15, 6, 17, 'v', 'f', 'f', 1);
  stepLegs(p, pose, L.far);
  p.rows(0, 14 + y, ['vv', '.vvv', '...vvv', '.....vv']);
  p.ellipse(10, 15 + y, 6.5, 2.4, 'v').rect(4, 14 + y, 12, 1, 'V').rect(4, 16 + y, 12, 1, 'f');
  p.rect(5, 13 + y, 1, 1, 'y').rect(8, 13 + y, 1, 1, 'y').rect(11, 13 + y, 1, 1, 'y');
  p.ellipse(17, 14 + y, 3.4, 2.2, 'v').rect(19, 14 + y, 3, 1, 'V');
  if (pose.eye === 'open') p.set(17, 13 + y, 'k').set(18, 13 + y, 'W');
  else if (pose.eye === 'closed') p.rect(17, 13 + y, 2, 1, 'f');
  else p.set(17, 13 + y, 'r');
  if (pose.mouth) p.rect(19, 15 + y, 3, 1, 'r').set(22, 15 + y, 'r');
  stepLegs(p, pose, L.near);
  return p;
};

const picaflor = bird('T', 'w', 'v', (p, y, e) => {
  p.rect(12, 7 + y, 2, 3, 'T').disc(13.5, 6 + y, 2.2, 'T').rect(15, 6 + y, 6, 1, 'k').rect(12, 8 + y, 2, 2, 'r');
  eye(p, e, 14, 5 + y);
  p.rect(1, 12 + y, 4, 2, 'v');
});
const cernicalo = bird('o', 'w', 'O', (p, y, e) => {
  p.rect(12, 6 + y, 3, 5, 'o').disc(14, 5 + y, 2.6, 'G').rect(16, 5 + y, 2, 2, 'y').set(17, 5 + y, 'k').rect(13, 6 + y, 1, 2, 'k');
  p.rect(12, 8 + y, 3, 3, 'w').set(13, 9 + y, 'k').set(15, 9 + y, 'k');
  eye(p, e, 14, 4 + y);
});

const flyPicaflor = (lift: number) =>
  fly(lift * 1.6, { body: 'T', belly: 'w', wingC: 'v', patch: null, tip: 'f', tail: 'v', head: (p, cy) => { p.disc(14, cy, 2, 'T').rect(16, cy, 6, 1, 'k').rect(13, cy + 1, 2, 2, 'r').set(14, cy - 1, 'W'); } });
const flyCernicalo = (lift: number) =>
  fly(lift, { body: 'o', belly: 'w', wingC: 'O', patch: 'y', tip: 'k', tail: 'd', head: (p, cy) => { p.disc(15, cy, 2.3, 'G').rect(17, cy, 2, 2, 'y').set(15, cy - 1, 'k').rect(14, cy + 1, 1, 2, 'k'); } });
const flyLoica = (lift: number) =>
  fly(lift, { body: 'G', belly: 'r', wingC: 'g', patch: 'w', tip: 'k', tail: 'g', head: (p, cy) => { p.disc(15, cy, 2.1, 'G').rect(17, cy, 2, 1, 'k').rect(14, cy + 1, 3, 2, 'r').set(15, cy - 1, 'k'); } });

export const personajesSprites4: SpriteDef[] = [
  character('chucao', chucao),
  character('picaflor', picaflor, flights(flyPicaflor)),
  character('sapito', sapito, (pose) => ({
    trotar: { fps: 8, frames: [pose({ legs: 'stand', dy: 0 }), pose({ legs: 'a', dy: -1 }), pose({ legs: 'b', dy: -2 }), pose({ legs: 'stand', dy: 0 })] },
  })),
  character('lagartija', lagartija),
  character('loica', loica, flights(flyLoica)),
  character('colocolo', colocolo),
  character('cernicalo', cernicalo, flights(flyCernicalo)),
];
