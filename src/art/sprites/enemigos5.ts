import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';

/*
 * Fase 12.7 — enemies of the cities, the coast, the south and Patagonia that used to borrow other
 * drawings: the brujo del Cerro, the ánima, the toro, the pillo, the tábano, the huillín and the
 * sailor of the Caleuche. Two frames each, ink outline added by `outlined`.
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

// ---- Brujo del Cerro: capa azul oscura, sombrero puntudo con cinta dorada, barba gris, bastón con luz ----
const brujo = (sway: number): Frame => {
  const p = new Pix(18, 24);
  // Staff with a glowing orb.
  p.rect(14, 8, 1, 15, 'd').disc(14.5, 6.5, 2, 'y').set(14, 6, 'W');
  // Pointed hat, bent at the tip, with a gold band.
  p.rect(7, 0, 2, 1, 'K').rect(6, 1, 4, 1, 'K').rect(5, 2, 6, 2, 'K').rect(4, 4, 8, 1, 'a').rect(4, 5, 8, 1, 'K').rect(2, 6, 12, 1, 'K').rect(3, 7, 10, 1, 'k');
  // Face in shadow, glowing eyes, long beard.
  p.rect(5, 7, 6, 4, 'l').rect(5, 7, 6, 1, 'C');
  p.set(6, 9, 'r').set(9, 9, 'r');
  p.rect(5, 11, 6, 3, 'G').rect(6, 14, 4, 2, 'G').rect(7, 16, 2, 1, 'g');
  // Cloak: a tall cone with a lighter edge, hem that sways.
  p.ellipse(8, 17, 6, 5.5, 'B').rect(3, 14, 10, 5, 'B');
  p.rect(2 + sway, 20, 12, 3, 'B').rect(2 + sway, 22, 2, 1, 'k').rect(6 + sway, 22, 2, 1, 'k').rect(10 + sway, 22, 2, 1, 'k');
  p.rect(3, 13, 1, 6, 'b').rect(4, 20, 1, 2, 'b');
  // Hand holding the staff.
  p.rect(12, 14, 3, 2, 'l');
  return outlined(p.frame());
};

// ---- Ánima: sábana blanca que flota, ojos y boca huecos, brazos caídos ----
const anima = (wave: number): Frame => {
  const p = new Pix(18, 20);
  p.ellipse(9, 8, 6.5, 7, 'w').rect(2, 8, 14, 8, 'w');
  // Wavy hem.
  for (let x = 2; x < 16; x++) {
    const down = (x + wave) % 4 < 2;
    p.rect(x, 16, 1, down ? 3 : 2, 'w');
  }
  // Shadow on the right side and under the arms.
  p.rect(14, 6, 2, 10, 'G').rect(13, 15, 3, 1, 'G');
  p.ellipse(9, 4, 3.2, 1.2, 'W');
  // Hollow eyes and mouth.
  p.rect(5, 6, 2, 4, 'k').rect(11, 6, 2, 4, 'k').rect(8, 12, 3, 3, 'k');
  p.set(5, 6, 'K').set(11, 6, 'K');
  // Arms hanging out of the sheet.
  p.rect(0, 10, 3, 2, 'w').rect(15, 10, 3, 2, 'G');
  return outlined(p.frame());
};

// ---- Toro del cerro: marrón oscuro, giba, cuernos blancos, anillo en la nariz ----
const toro = (step: boolean): Frame => {
  const p = new Pix(28, 20);
  // Tail with a tuft.
  p.rect(1, 6, 1, 6, 'd').rect(0, 11, 3, 2, 'k');
  // Back legs and front legs, stepping.
  const a = step ? 0 : 1;
  p.rect(5, 14, 3, 5 + a, 'd').rect(10, 14, 3, 6 - a, 'd').rect(17, 14, 3, 5 + a, 'd').rect(22, 14, 3, 6 - a, 'd');
  p.rect(5, 18 + a, 3, 1, 'k').rect(10, 19 - a, 3, 1, 'k').rect(17, 18 + a, 3, 1, 'k').rect(22, 19 - a, 3, 1, 'k');
  // Heavy body with a hump and a lighter belly.
  p.ellipse(13, 10, 10, 5.5, 'd').ellipse(18, 6.5, 5, 3.4, 'd').ellipse(12, 13, 8, 1.8, 'C');
  p.rect(8, 6, 8, 1, 'C');
  // Head, snout, ring, horns and a red eye.
  p.rect(21, 7, 6, 6, 'd').rect(25, 10, 3, 4, 'C').rect(21, 5, 6, 3, 'd');
  p.set(27, 13, 'y').set(26, 14, 'y');
  p.rect(20, 3, 1, 3, 'W').rect(19, 2, 1, 2, 'W').rect(26, 3, 1, 3, 'W').rect(27, 2, 1, 2, 'W');
  p.set(23, 8, 'r').set(24, 8, 'k').set(27, 11, 'k');
  return outlined(p.frame());
};

// ---- Pillo de la feria: gorro rojo, antifaz, polera a rayas y un saco al hombro ----
const pillo = (stride: boolean): Frame => {
  const p = new Pix(16, 22);
  // Sack of loot over the back.
  p.disc(11.5, 11, 3.8, 'A').rect(9, 7, 3, 2, 'A').rect(10, 6, 1, 2, 'd').set(10, 5, 'y');
  p.disc(11.5, 11, 2.2, 'a');
  // Red cap with a bobble, face, black mask with white eyes.
  p.rect(3, 1, 8, 3, 'r').rect(2, 4, 10, 1, 'R').disc(7, 0.5, 1.2, 'W');
  p.rect(3, 5, 8, 5, 'l').rect(3, 7, 8, 2, 'k').set(5, 8, 'W').set(9, 8, 'W');
  p.rect(5, 10, 4, 1, 'C');
  // Striped shirt, arm, dark trousers and running legs.
  for (let y = 11; y < 16; y++) p.rect(3, y, 8, 1, y % 2 === 0 ? 'k' : 'w');
  p.rect(1, 12, 2, 3, 'l').rect(11, 11, 2, 2, 'l');
  p.rect(3, 16, 8, 2, 'K');
  if (stride) p.rect(3, 18, 3, 3, 'K').rect(9, 18, 3, 2, 'K').rect(3, 21, 4, 1, 'd').rect(9, 20, 4, 1, 'd');
  else p.rect(4, 18, 3, 2, 'K').rect(8, 18, 3, 3, 'K').rect(3, 20, 4, 1, 'd').rect(8, 21, 4, 1, 'd');
  return outlined(p.frame());
};

// ---- Tábano: mosca grande y rayada, ojos rojos gigantes y alas transparentes ----
const tabano = (up: boolean): Frame => {
  const p = new Pix(18, 14);
  const wy = up ? 2 : 5;
  p.ellipse(7, wy, 5, 2, 's').ellipse(10, wy + 1, 4, 1.6, 'W').rect(5, wy, 6, 1, 'G');
  p.ellipse(8, 8, 5, 2.8, 'd').rect(5, 6, 1, 5, 'y').rect(8, 6, 1, 5, 'y').rect(11, 7, 1, 3, 'y');
  p.rect(2, 8, 2, 2, 'k').set(1, 9, 'k');
  p.disc(13, 7, 3, 'k').disc(13.5, 6.5, 2.3, 'r').set(13, 5, 'W').set(12, 6, 'R');
  p.rect(15, 9, 3, 1, 'k');
  p.set(7, 11, 'k').set(9, 11, 'k').set(11, 11, 'k').set(6, 12, 'k').set(10, 12, 'k');
  return outlined(p.frame());
};

// ---- Huillín: nutria chilena de río, pardo oscuro, pecho claro, bigotes y cola gruesa ----
const huillin = (step: boolean): Frame => {
  const p = new Pix(26, 14);
  p.rows(0, 7, ['dd', '.ddd', '..ddd', '...dd']);
  p.ellipse(11, 7, 8.5, 3.6, 'd').ellipse(11, 9, 6, 1.6, 'C').rect(6, 4, 8, 1, 'C');
  p.disc(20, 6, 3.4, 'd').ellipse(23, 8, 2.6, 1.8, 'C');
  p.set(25, 7, 'k').set(24, 7, 'k').disc(21, 5, 1, 'W').set(21, 5, 'k');
  p.rect(17, 3, 2, 2, 'd').set(24, 9, 'w').set(25, 9, 'w').set(26, 8, 'w');
  const a = step ? 1 : 0;
  p.rect(7, 10, 2, 3 + a, 'd').rect(14, 10, 2, 4 - a, 'd').rect(7, 12 + a, 3, 1, 'k').rect(14, 13 - a, 3, 1, 'k');
  return outlined(p.frame());
};

// ---- Marinero del Caleuche: espectro azul verdoso, gorra de capitán, brillo turquesa en los ojos ----
const marinero = (wave: number): Frame => {
  const p = new Pix(16, 24);
  // Captain's cap.
  p.rect(3, 0, 10, 3, 'w').rect(2, 3, 12, 1, 'k').rect(4, 1, 8, 1, 'b').set(8, 1, 'a');
  // Pale face, glowing eyes.
  p.rect(4, 4, 8, 6, 'i').rect(4, 4, 8, 1, 'I');
  p.rect(5, 6, 2, 2, 't').rect(9, 6, 2, 2, 't').set(5, 6, 'W').set(9, 6, 'W');
  p.rect(6, 9, 4, 1, 'I');
  // Striped jersey made of mist.
  p.rect(3, 10, 10, 8, 'i');
  for (const y of [11, 13, 15, 17]) p.rect(3, y, 10, 1, 'I');
  p.rect(0, 11, 3, 2, 'i').rect(13, 11, 3, 2, 'I');
  // The body fades into a wavy tail of fog.
  for (let x = 3; x < 13; x++) {
    const down = (x + wave) % 3 === 0 ? 5 : 3;
    p.rect(x, 18, 1, down, x < 6 ? 'i' : 'I');
  }
  return outlined(p.frame());
};

export const enemigosCiudades: SpriteDef[] = [
  enemy('brujo', 'flotar', 3, [brujo(0), brujo(1)], 0.92),
  enemy('anima', 'flotar', 3, [anima(0), anima(2)], 0.9),
  enemy('toro', 'caminar', 5, [toro(false), toro(true)], 0.95),
  enemy('pillo', 'correr', 7, [pillo(false), pillo(true)], 0.95),
  enemy('tabano', 'volar', 14, [tabano(true), tabano(false)], 0.6),
  enemy('huillin', 'correr', 8, [huillin(false), huillin(true)], 0.9),
  enemy('marinero', 'flotar', 3, [marinero(0), marinero(1)], 0.92),
];
