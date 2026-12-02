import { Pix } from '../draw.ts';
import { outlined, type Frame } from '../types.ts';

/** Fase 12.8: icons (14×14 with ink outline) of the weapons taken from the document. */
const P = (): Pix => new Pix(14, 14);
const icon = (p: Pix): Frame => outlined(p.frame());

export const ICONOS_ARMAS: Record<string, Frame> = {
  fiera: icon(P().rect(6, 1, 2, 12, 'r').rect(1, 6, 12, 2, 'r').disc(7, 7, 2.5, 'o').set(7, 7, 'y')),
  gorrion: icon(P().rect(2, 2, 2, 2, 'y').rect(10, 2, 2, 2, 'y').rect(2, 10, 2, 2, 'y').rect(10, 10, 2, 2, 'y').rect(4, 4, 2, 2, 'a').rect(8, 4, 2, 2, 'a').rect(4, 8, 2, 2, 'a').rect(8, 8, 2, 2, 'a')),
  palomaBlanca: icon(P().ellipse(7, 8, 3, 2.5, 'W').rect(1, 3, 5, 2, 'W').rect(8, 3, 5, 2, 'W').set(7, 4, 'w').set(7, 5, 'y')),
  alasDeJote: icon(P().ellipse(7, 8, 3, 2.5, 'd').rect(1, 3, 5, 2, 'k').rect(8, 3, 5, 2, 'k').set(7, 5, 'r')),
  animita: icon(P().rect(5, 0, 4, 12, 'y').rect(6, 0, 2, 12, 'W').rect(3, 11, 8, 2, 'r').set(7, 12, 'y')),
  caracu: icon(P().rect(3, 6, 8, 2, 'W').disc(3, 5, 1.6, 'W').disc(3, 9, 1.6, 'W').disc(11, 5, 1.6, 'W').disc(11, 9, 1.6, 'W')),
  cuete: icon(P().rect(5, 4, 4, 8, 'r').rect(5, 4, 4, 1, 'y').rect(6, 1, 1, 3, 'd').set(6, 0, 'y').set(7, 0, 'o')),
  carretilla: icon(P().rect(2, 4, 8, 5, 'a').rect(2, 4, 8, 1, 'd').disc(10, 11, 2, 'k').rect(10, 6, 4, 1, 'd')),
  polvoDeEstrellas: icon(P().set(7, 2, 'y').set(6, 3, 'y').set(8, 3, 'y').rect(5, 4, 5, 1, 'W').set(3, 8, 'y').set(10, 9, 'W').set(6, 11, 'y').set(11, 4, 'y').set(2, 5, 'W')),
  cachureos: icon(P().disc(4, 5, 2.4, 'v').disc(10, 5, 2.4, 'o').disc(7, 10, 2.4, 'b').set(3, 4, 'W').set(9, 4, 'W').set(6, 9, 'W')),
  escapulario: icon(P().rect(3, 1, 8, 2, 'd').rect(4, 3, 6, 8, 'y').rect(5, 4, 4, 6, 'a').rect(6, 6, 2, 2, 'r')),
  puelche: icon(P().rect(1, 3, 10, 1, 'W').rect(3, 6, 10, 1, 'b').rect(1, 9, 9, 1, 'W').set(11, 4, 'W').set(12, 7, 'b')),
  sableDelRoto: icon(P().rect(6, 0, 2, 9, 'W').rect(7, 0, 1, 9, 'g').rect(4, 9, 6, 1, 'a').rect(6, 10, 2, 3, 'd')),
  queltehues: icon(P().ellipse(7, 8, 3, 3, 'W').rect(1, 2, 4, 3, 'k').rect(9, 2, 4, 3, 'k').rect(6, 4, 2, 1, 'k').set(7, 5, 'y').set(7, 11, 'o')),
  perdigones: icon(P().disc(3, 4, 1.4, 'y').disc(8, 3, 1.4, 'y').disc(11, 7, 1.4, 'y').disc(5, 8, 1.4, 'a').disc(9, 11, 1.4, 'y').disc(2, 11, 1.4, 'a')),
  luzMala: icon(P().disc(7, 9, 3.5, 'v').disc(7, 9, 1.8, 'W').rect(6, 0, 2, 5, 'v').set(7, 5, 'W')),
  cuecaHelada: icon(P().disc(7, 7, 5.5, 't').disc(7, 7, 3.5, 'k').disc(7, 7, 2.4, 'W').set(7, 2, 'W').set(7, 12, 'W')),
  pachamama: icon(P().ellipse(7, 7, 6, 4, 'W').disc(7, 7, 3, 'v').disc(7, 7, 1.5, 'k')),
  neon: icon(P().rect(0, 6, 14, 2, 'p').rect(6, 0, 2, 14, 'p').rect(0, 6, 14, 1, 'W').rect(6, 0, 1, 14, 'W')),
  piedraDeLaMachi: icon(P().ellipse(7, 8, 4.5, 4, 's').ellipse(6, 7, 2, 1.5, 'W').set(11, 3, 'y').set(2, 3, 'y')),
  lanzaDeToqui: icon(P().rect(1, 12, 9, 1, 'd').rect(2, 11, 9, 1, 'd').rect(9, 7, 2, 4, 'W').rect(10, 4, 2, 4, 'W').set(11, 3, 'W').set(5, 10, 'r')),
  conjuro: icon(P().disc(7, 7, 4, 'g').disc(7, 7, 2, 'p').set(7, 7, 'W').set(1, 3, 'p').set(12, 11, 'p').set(11, 2, 'g')),
  palomaVandala: icon(P().ellipse(7, 8, 3, 2.5, 'W').rect(1, 3, 5, 2, 'W').rect(8, 3, 5, 2, 'W').rect(0, 2, 2, 1, 'k').rect(12, 2, 2, 1, 'k').set(7, 5, 'r')),
  rayosDeLaFiera: icon(P().rect(6, 0, 2, 14, 'W').rect(0, 6, 14, 2, 'W').rect(2, 2, 2, 2, 'p').rect(10, 2, 2, 2, 'p').rect(2, 10, 2, 2, 'p').rect(10, 10, 2, 2, 'p').disc(7, 7, 2, 'r')),
  luminaria: icon(P().disc(7, 6, 4, 'y').disc(7, 6, 2, 'W').rect(6, 10, 2, 3, 'd').rect(4, 13, 6, 1, 'd')),
  torbellino: icon(P().disc(7, 7, 5.5, 'b').disc(7, 7, 3.5, 'k').rect(7, 1, 1, 6, 'W').rect(7, 7, 5, 1, 'W').rect(3, 7, 4, 1, 'W').rect(7, 7, 1, 5, 'W')),
  bolsaDeFeria: icon(P().rect(3, 4, 8, 8, 'a').rect(3, 4, 8, 1, 'd').rect(5, 1, 4, 3, 'r').rect(6, 7, 2, 2, 'W').set(4, 6, 'y').set(9, 10, 'y')),
  ofrenda: icon(P().rect(2, 8, 10, 4, 'd').rect(3, 7, 8, 1, 'a').disc(7, 5, 3, 'y').disc(7, 5, 1.5, 'W').rect(6, 0, 2, 2, 'y')),
  pescado: icon(P().ellipse(7, 7, 5.5, 3, 'o').rect(1, 4, 3, 2, 'r').rect(1, 8, 3, 2, 'r').rect(2, 6, 2, 2, 'o').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'r')),
  jurelazo: icon(P().ellipse(7, 7, 5.5, 3, 's').rect(1, 4, 3, 2, 'b').rect(1, 8, 3, 2, 'b').rect(2, 6, 2, 2, 's').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'b')),
  merluzamoto: icon(P().ellipse(7, 7, 5.5, 3, 't').rect(1, 4, 3, 2, 'b').rect(1, 8, 3, 2, 'b').rect(2, 6, 2, 2, 't').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'b')),
  reinetaDivina: icon(P().ellipse(7, 7, 5.5, 3, 'y').rect(1, 4, 3, 2, 'a').rect(1, 8, 3, 2, 'a').rect(2, 6, 2, 2, 'y').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'a')),
  congrioGigante: icon(P().ellipse(7, 7, 5.5, 3, 'p').rect(1, 4, 3, 2, 'g').rect(1, 8, 3, 2, 'g').rect(2, 6, 2, 2, 'p').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'g')),
  pescaderiaInsuperable: icon(P().ellipse(7, 7, 5.5, 3, 'W').rect(1, 4, 3, 2, 'k').rect(1, 8, 3, 2, 'k').rect(2, 6, 2, 2, 'W').set(10, 6, 'k').set(9, 9, 'W').rect(6, 5, 3, 1, 'k')),
  fogon: icon(P().rect(2, 11, 10, 2, 'd').ellipse(7, 7, 3.5, 4.5, 'r').ellipse(7, 8, 2, 3, 'o').set(7, 9, 'y')),
};
