import { Pix } from '../draw.ts';
import { outlined, type Frame, type SpriteDef } from '../types.ts';

/*
 * Fase 10.4: los dos enemigos de Santiago. Miran a la derecha y se espejan en el juego.
 *  - Colectivo: el auto negro de techo amarillo que corre por la calle y embiste.
 *  - Rata de plaza: chica, rápida y siempre en grupo.
 */
const enemy = (name: string, anims: Record<string, { fps: number; frames: Frame[] }>, anchorY: number): SpriteDef => {
  const first = Object.values(anims)[0]?.frames[0] ?? [];
  return {
    name,
    group: 'enemigos',
    width: first[0]?.length ?? 0,
    height: first.length,
    anchor: { x: 0.5, y: anchorY },
    flash: true,
    elite: true,
    animations: anims,
  };
};

const colectivo = (spin: boolean): Frame => {
  const p = new Pix(28, 15);
  const b = spin ? 1 : 0;
  // Yellow taxi roof (the colectivo's trademark) with a lit sign on top.
  p.rect(10, 0, 8, 2, 'y').rect(11, 0, 6, 1, 'W').rect(7, 2, 15, 2, 'y').rect(7, 3, 15, 1, 'a');
  // Cabin: dark pillars and blue windows with a glint.
  p.rect(6, 4, 17, 4 , 'K');
  p.rect(7, 4, 6, 4, 's').rect(14, 4, 7, 4, 's').set(8, 4, 'W').set(9, 5, 'W').set(15, 4, 'W').set(16, 5, 'W');
  // Long black body, shiny top edge, door line and handle.
  p.rect(0, 8, 28, 5, 'k').rect(1, 8, 26, 1, 'g').rect(0, 12, 28, 1, 'K');
  p.rect(13, 9, 1, 3, 'K').rect(10, 9, 2, 1, 'G').rect(17, 9, 2, 1, 'G');
  // Taillight, headlight and chrome bumpers.
  p.rect(0, 9, 2, 2, 'r').rect(26, 9, 2, 2, 'y').set(27, 9, 'W').rect(0, 12, 2, 1, 'G').rect(26, 12, 2, 1, 'G');
  // Wheels with hubs; the whole car bounces a pixel (two frames).
  for (const x of [5, 20]) {
    p.disc(x + 2, 12.5 + b * 0, 3, 'k').disc(x + 2, 12.5, 1.5, 'G').set(x + 2, 12, spin ? 'W' : 'g');
  }
  return outlined(p.frame());
};

const rata = (step: boolean): Frame => {
  const p = new Pix(14, 7);
  // Dark brown (it has to stand out against the grey paving).
  p.ellipse(7, 3.5, 4.6, 2.4, 'd').ellipse(8, 3, 3, 1.4, 'C');
  p.rect(10, 2, 4, 3, 'd').set(13, 3, 'p').set(9, 1, 'p').set(11, 1, 'p');
  p.set(11, 2, 'k').set(11, 3, 'W');
  // A long pink tail that flicks.
  p.rect(0, step ? 4 : 5, 3, 1, 'p').set(0, step ? 3 : 6, 'p');
  // Little legs.
  p.set(step ? 5 : 6, 6, 'K').set(step ? 8 : 7, 6, 'K');
  return outlined(p.frame());
};

export const enemigosCiudad: SpriteDef[] = [
  enemy('colectivo', { andar: { fps: 12, frames: [colectivo(false), colectivo(true)] } }, 0.9),
  enemy('rata', { correr: { fps: 14, frames: [rata(false), rata(true)] } }, 0.85),
];
