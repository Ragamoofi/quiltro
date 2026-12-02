import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';

/*
 * Fase 12 — big drawings for the bosses of the wave tables (levels 2 to 5): the runaway micro, the
 * colossal sea lion, the camahueto, the puma and the giant condor. Two frames each; the ink outline
 * is added by `outlined`.
 */
const boss = (name: string, anim: string, fps: number, frames: Frame[], anchorY = 0.92): SpriteDef => ({
  name,
  group: 'enemigos',
  width: frames[0]?.[0]?.length ?? 0,
  height: frames[0]?.length ?? 0,
  anchor: { x: 0.5, y: anchorY },
  flash: true,
  elite: true,
  animations: { [anim]: { fps, frames } },
});

// ---- La micro descontrolada: bus amarillo con franja verde, cara furiosa en el parabrisas ----
const bus = (bob: number): Frame => {
  const p = new Pix(48, 32);
  const y = bob;
  // Exhaust puffs behind.
  p.disc(2, 24 + y, 2, 'G').disc(5, 21 + y, 1.5, 'g').set(0, 19 + y, 'G');
  // Body, roof and the green stripe.
  p.rect(5, 6 + y, 40, 19, 'y').rect(5, 6 + y, 40, 2, 'a').rect(7, 3 + y, 34, 3, 'g').rect(10, 2 + y, 8, 1, 'G').rect(5, 19 + y, 40, 3, 'v').rect(5, 22 + y, 40, 1, 'f');
  p.rect(5, 24 + y, 40, 1, 'A');
  // Side windows.
  for (let i = 0; i < 5; i++) p.rect(8 + i * 6, 9 + y, 5, 7, 's').rect(8 + i * 6, 9 + y, 5, 1, 'W').rect(12 + i * 6, 10 + y, 1, 5, 'b');
  // Furious front: windshield with eyebrows, red eyes, and a snarling grille with teeth.
  p.rect(39, 8 + y, 7, 9, 's').rect(39, 8 + y, 7, 1, 'W');
  p.rect(40, 10 + y, 2, 1, 'k').rect(43, 10 + y, 2, 1, 'k').rect(41, 11 + y, 2, 2, 'r').rect(44, 11 + y, 2, 2, 'r').set(41, 11 + y, 'W').set(44, 11 + y, 'W');
  p.rect(41, 14 + y, 4, 1, 'k');
  p.rect(41, 18 + y, 6, 6, 'k');
  for (let i = 0; i < 3; i++) p.rect(42 + i * 2, 18 + y, 1, 2, 'W').rect(42 + i * 2, 22 + y, 1, 2, 'W');
  p.rect(46, 15 + y, 2, 3, 'r').set(47, 16 + y, 'y');
  // Wheels.
  for (const x of [13, 36]) p.disc(x, 26 + y, 4.5, 'k').disc(x, 26 + y, 2, 'G').set(x, 26 + y, 'W');
  return outlined(p.frame());
};

// ---- El lobo marino colosal: pardo, cuello grueso, bigotes, boca abierta con colmillos ----
const lobo = (up: boolean): Frame => {
  const p = new Pix(52, 32);
  const hy = up ? -2 : 1;
  // Back flippers like a tail fan.
  p.rows(0, 17, ['dd', 'dddd', '.dddd', '..ddd', '...dd']).rect(1, 19, 5, 1, 'C');
  // Long heavy body with a pale belly.
  p.ellipse(22, 19, 18, 8.5, 'd').ellipse(22, 22, 14, 3.4, 'C').ellipse(18, 14, 12, 3, 'C');
  // Front flippers pushing the ground.
  p.rect(26, 24, 11, 4, 'd').rect(35, 27, 5, 2, 'd').rect(28, 25, 8, 1, 'C');
  // Thick neck and big head.
  p.ellipse(35, 12 + hy, 7, 8, 'd').ellipse(40, 8 + hy, 7.5, 6.5, 'd').ellipse(41, 6 + hy, 5, 2, 'C');
  // Snout with an open, snarling mouth.
  p.rect(43, 8 + hy, 8, 5, 'd').rect(44, 12 + hy, 7, 3, 'R').rect(44, 11 + hy, 7, 1, 'k');
  for (const x of [44, 46, 48, 50]) p.rect(x, 12 + hy, 1, 2, 'W');
  p.rect(48, 9 + hy, 3, 2, 'k').set(50, 9 + hy, 'g');
  // Eye, whiskers and a scar.
  p.rect(40, 6 + hy, 2, 2, 'k').set(40, 6 + hy, 'r').set(41, 5 + hy, 'W');
  p.rect(46, 8 + hy, 6, 1, 'w').rect(47, 7 + hy, 5, 1, 'w').rect(46, 10 + hy, 5, 1, 'G');
  p.rect(37, 4 + hy, 1, 4, 'k');
  return outlined(p.frame());
};

// ---- El camahueto: toro azul oscuro con un solo cuerno en espiral, melena de llamas celestes ----
const camahueto = (flame: boolean): Frame => {
  const p = new Pix(48, 34);
  const f = flame ? 1 : 0;
  // Tail of blue flames.
  p.rows(0, 8 - f, ['..s', '.sbs', 'sbb', 'bB', 'B']);
  // Four legs with hooves, mid-gallop.
  p.rect(7, 22, 4, 8 + f, 'K').rect(14, 22, 4, 9 - f, 'K').rect(27, 22, 4, 8 + f, 'K').rect(34, 22, 4, 9 - f, 'K');
  for (const [x, h] of [[7, 30 + f], [14, 31 - f], [27, 30 + f], [34, 31 - f]] as const) p.rect(x, h, 4, 2, 'k');
  // Massive body, hump and a lighter belly.
  p.ellipse(22, 16, 17, 9, 'K').ellipse(28, 9.5, 8, 5, 'K').ellipse(22, 22, 13, 2.6, 'g').rect(10, 9, 14, 1, 'B');
  // Mane: a crest of blue flames along the back and over the neck, flickering.
  for (let x = 14; x < 38; x++) {
    const h = 2 + ((x * 7 + (flame ? 3 : 0)) % 5);
    p.rect(x, 7 - h + (x > 28 ? 1 : 2), 1, h, x % 3 === 0 ? 's' : x % 3 === 1 ? 'b' : 'B');
  }
  p.rect(30, 6, 8, 3, 'B');
  // Head with a glowing eye, flared nostrils and the long spiral horn.
  p.rect(36, 10, 9, 8, 'K').rect(42, 14, 6, 5, 'g').set(46, 17, 'k').set(46, 15, 'k').rect(38, 9, 7, 2, 'B');
  p.rect(39, 12, 3, 2, 'y').set(40, 12, 'W').set(39, 13, 'r');
  // Horn: long, tapering and twisted, pale with grey turns.
  p.rect(41, 8, 3, 2, 'W').rect(42, 6, 3, 2, 'w').rect(43, 4, 2, 2, 'W').rect(44, 2, 2, 2, 'w').set(45, 0, 'W').set(45, 1, 'W');
  p.set(41, 9, 'G').set(43, 7, 'G').set(44, 5, 'G').set(45, 3, 'G');
  p.rect(36, 9, 3, 2, 'K').rect(35, 7, 2, 3, 'K');
  return outlined(p.frame());
};

// ---- El puma bravo: dorado, bajo y largo, saltando, garras fuera y cola larga ----
const puma = (leap: boolean): Frame => {
  const p = new Pix(52, 28);
  const y = leap ? -3 : 1;
  // Tail curling up.
  p.rows(0, 8 + y, ['.cc', 'c.cc', 'c..cc', 'c...cC', '.....cC']);
  // Long muscular body, lighter belly.
  p.ellipse(22, 15 + y, 16, 6.5, 'c').ellipse(22, 19 + y, 13, 2.4, 'l').ellipse(16, 11 + y, 10, 2.2, 'C');
  // Legs: stretched forward and back when leaping, crouched otherwise.
  if (leap) {
    p.rect(2, 18 + y, 9, 3, 'c').rect(0, 20 + y, 4, 2, 'C').rect(32, 14 + y, 12, 3, 'c').rect(42, 13 + y, 4, 2, 'C');
    for (const x of [44, 46, 48]) p.rect(x, 15 + y, 1, 2, 'W');
  } else {
    p.rect(8, 19 + y, 4, 7, 'c').rect(16, 20 + y, 4, 6, 'c').rect(28, 19 + y, 4, 7, 'c').rect(34, 20 + y, 4, 6, 'c');
    for (const x of [8, 16, 28, 34]) p.rect(x, 26 + y, 5, 2, 'C').rect(x + 1, 27 + y, 1, 1, 'W');
  }
  // Head: round with pointed ears, white muzzle, golden eye, fangs.
  p.ellipse(41, 10 + y, 6.5, 5.5, 'c').ellipse(46, 12 + y, 3.6, 2.6, 'l').rect(37, 3 + y, 3, 3, 'c').rect(43, 3 + y, 3, 3, 'c').set(38, 4 + y, 'p').set(44, 4 + y, 'p');
  p.rect(48, 11 + y, 3, 2, 'k').rect(45, 13 + y, 4, 1, 'R').rect(45, 14 + y, 1, 2, 'W').rect(48, 14 + y, 1, 2, 'W');
  p.rect(41, 8 + y, 3, 2, 'a').set(42, 8 + y, 'k').rect(40, 7 + y, 4, 1, 'C');
  return outlined(p.frame());
};

// ---- El cóndor gigante: negro con collar blanco, cabeza roja pelada, alas abiertas ----
const condor = (down: boolean): Frame => {
  const p = new Pix(56, 36);
  const lift = down ? -5 : 4;
  // Both wings: broad, tapering to the tip, black with a white patch and scalloped feather ends.
  for (let i = 0; i < 24; i++) {
    const t = i / 23; // 0 at the tip, 1 at the body
    const thick = Math.round(5 + t * 9);
    const yc = Math.round(15 - lift * (1 - t) * 1.4);
    const top = yc - Math.round(thick * 0.45);
    for (const x of [i, 55 - i]) {
      p.rect(x, top, 1, thick, 'k');
      p.set(x, top, 'K');
      if (t > 0.2 && t < 0.62) p.rect(x, top + 2, 1, Math.max(1, Math.round(thick * 0.45)), 'W');
      if (i % 3 === 0) p.set(x, top + thick, 'k');
      if (i % 3 === 1) p.set(x, top + thick + 1, 'K');
    }
  }
  // Body and the white ruff.
  p.ellipse(28, 24, 6, 9, 'k').rect(24, 20, 8, 2, 'K');
  p.ellipse(28, 15, 7, 3.2, 'W').ellipse(28, 16, 5, 1.6, 'w');
  // Bare red head with the hooked beak and a fleshy comb.
  p.ellipse(28, 9, 4.2, 5, 'r').rect(26, 3, 4, 2, 'R').rect(27, 4, 2, 3, 'p');
  p.rect(26, 10, 4, 3, 'y').set(27, 12, 'a').set(28, 13, 'a');
  p.rect(25, 8, 2, 1, 'k').rect(29, 8, 2, 1, 'k').set(26, 8, 'W').set(29, 8, 'W');
  // Talons.
  p.rect(25, 32, 2, 3, 'y').rect(30, 32, 2, 3, 'y');
  return outlined(p.frame());
};

export const jefesNiveles: SpriteDef[] = [
  boss('jefeBus', 'rugir', 4, [bus(0), bus(1)], 0.92),
  boss('jefeLobo', 'rugir', 3, [lobo(false), lobo(true)], 0.92),
  boss('jefeCamahueto', 'embestir', 5, [camahueto(false), camahueto(true)], 0.94),
  boss('jefePuma', 'saltar', 4, [puma(false), puma(true)], 0.92),
  boss('jefeCondor', 'volar', 5, [condor(false), condor(true)], 0.6),
];
