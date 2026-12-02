/**
 * Level 1, Norte Grande: 30 minutes of per-minute waves, following the enemy document (its first
 * stage). Life, contact damage, knockback and experience are the document's; speeds are its numbers
 * × 0,8 (our pixels). Each document enemy wears one of our drawings.
 */
import type { EnemyDef } from './enemigos.ts';

export const NIVEL_MINUTOS = 30;
/** The trip can be played at the document's 30 minutes or squeezed into 20 or 15 (the same waves, faster). */
export const DURACIONES = [15, 20, 30] as const;
/** The standard trip: 15 minutes (the document's 30-minute tables squeezed into half the time). */
export const DURACION_NORMAL = 15;
/** How much of the compression goes into experience: xp × comp^this (0 = none, 1 = all of it). */
export const XP_COMP_EXP = 0;

/**
 * The document's tables run in 30 minutes. In a shorter trip they are squeezed, but the first six
 * document minutes (the build is still being born) are stretched so the opening is not rushed:
 * `segundoDoc` turns real seconds of the trip into seconds of the document's clock, and
 * `segundoReal` is its inverse.
 */
const RAMPA_DOC = 6 * 60;
const estiramiento = (dur: number): number => 1 + 0.35 * (NIVEL_MINUTOS / dur - 1);

export function segundoDoc(real: number, dur: number): number {
  const k = NIVEL_MINUTOS / dur;
  const rampaReal = (RAMPA_DOC / k) * estiramiento(dur);
  if (real <= rampaReal) return (real * k) / estiramiento(dur);
  const restoReal = dur * 60 - rampaReal;
  const restoDoc = NIVEL_MINUTOS * 60 - RAMPA_DOC;
  return RAMPA_DOC + ((real - rampaReal) * restoDoc) / restoReal;
}

export function segundoReal(doc: number, dur: number): number {
  const k = NIVEL_MINUTOS / dur;
  const rampaReal = (RAMPA_DOC / k) * estiramiento(dur);
  if (doc <= RAMPA_DOC) return (doc * estiramiento(dur)) / k;
  const restoReal = dur * 60 - rampaReal;
  const restoDoc = NIVEL_MINUTOS * 60 - RAMPA_DOC;
  return rampaReal + ((doc - RAMPA_DOC) * restoReal) / restoDoc;
}
/** Document speed (100 = reference) to our speed units. */
const VEL = 0.8;
/** Fixed-direction swarms: the document says 700, unreadable on our screen. */
const VEL_ENJAMBRE = 300;

/** Periodic spawns stop at this many alive (180 on phones); nothing at all appears at the hard cap. */
export const TOPE_PERIODICO = 300;
export const TOPE_TOTAL = 500;
/** Surviving to the time limit pays this much, plus this per unused life. */
export const PREMIO_META = 500;
export const PREMIO_VIDA_SIN_USAR = 100;

export function enemy(id: string, look: string, hp: number, damage: number, speed: number, knock: number, xp: number, more: Partial<EnemyDef> = {}): EnemyDef {
  const drop = xp <= 2 ? 'sopaipilla' : xp <= 9 ? 'completo' : 'chorrillana';
  return { id, nameKey: `enemigos.${id}`, zone: 'norte', behavior: 'perseguir', hp, damage, speed: speed * VEL, drop, xp, knock, look, size: 16, wave: true, ...more };
}

const swarm = { behavior: 'recto', speed: VEL_ENJAMBRE } as const;
const perLevel = { hpPerLevel: true } as const;

export const ENEMIGOS_OLEADA: readonly EnemyDef[] = [
  enemy('zancudoNorte', 'zancudo', 1, 5, 140, 1, 1),
  enemy('zancudoBravo', 'zancudo', 5, 5, 140, 1, 1),
  enemy('pericote', 'rata', 10, 10, 100, 0.8, 1),
  enemy('guanacoBravo', 'guanaco', 15, 10, 100, 1, 2),
  enemy('chonchonDesierto', 'chonchon', 10, 5, 200, 0, 1.5),
  enemy('loboArica', 'loboMarino', 70, 10, 100, 0.3, 2.5),
  enemy('loboCano', 'loboMarino', 150, 10, 100, 0.3, 2.5),
  enemy('joteGigante', 'jote', 270, 10, 140, 0.1, 2.5),
  enemy('pumaNorte', 'puma', 180, 14, 130, 0.8, 2),
  enemy('basiliscoNorte', 'basilisco', 500, 20, 80, 0, 3),
  enemy('momiaChinchorro', 'momia', 500, 20, 80, 0, 3),
  enemy('florDesierto', 'ananuca', 30, 1, 20, 1, 2, perLevel),
  enemy('copaoCarnivoro', 'copao', 500, 20, 80, 0, 3),
  enemy('enjambreZancudos', 'zancudo', 1, 1, 0, 1, 1, swarm),
  enemy('enjambreChonchones', 'chonchon', 10, 5, 0, 0, 1.5, swarm),
  // Wave bosses: they drop a box. The two shining mosquitoes have no figures in the document (estimate).
  enemy('zancudoLuminoso', 'zancudo', 10, 5, 140, 0.5, 30, perLevel),
  enemy('zancudoPlateado', 'zancudo', 20, 10, 140, 0.5, 30, perLevel),
  // The plain big one as a boss (minute 5 and the Arcana slots): fixed life.
  enemy('basiliscoCofre', 'basilisco', 500, 20, 80, 0, 30),
  enemy('basiliscoJefe', 'basilisco', 150, 20, 160, 0, 50, perLevel),
  enemy('joteJefe', 'jote', 500, 20, 140, 0, 25, perLevel),
  enemy('pumaJefe', 'puma', 200, 20, 130, 0.1, 30, perLevel),
  enemy('momiaMayor', 'momia', 250, 20, 80, 0, 25, perLevel),
  // The Reaper: at 30:00, and one more every minute.
  enemy('laPelada', 'pelada', 655350, 65535, 520, 0, 0, { ...perLevel, immortal: true }),
];

export type EventoOleada = 'enjambre' | 'fantasmas' | 'flores';

export interface OleadaDef {
  /** Enemies of the wave. */
  readonly enemies: readonly string[];
  /** Minimum alive, and seconds between spawns. */
  readonly min: number;
  readonly interval: number;
  readonly bosses?: readonly string[];
  /** The stage boss (one of our own), with the life the document gives that slot × player level. */
  readonly stageBoss?: { readonly id: string; readonly hpPerLevel: number };
  readonly events?: readonly EventoOleada[];
}

const Z = 'zancudoNorte';
const ZB = 'zancudoBravo';
const PER = 'pericote';
const GUA = 'guanacoBravo';
const CHO = 'chonchonDesierto';
const LOB = 'loboArica';
const LOC = 'loboCano';
const JOT = 'joteGigante';
const PUM = 'pumaNorte';
const BAS = 'basiliscoNorte';
const CAM = 'momiaChinchorro';
const FLO = 'florDesierto';
const MIC = 'copaoCarnivoro';

function w(enemies: string[], min: number, interval: number, more: Omit<OleadaDef, 'enemies' | 'min' | 'interval'> = {}): OleadaDef {
  return { enemies, min, interval, ...more };
}

/** One wave per minute, 0 to 29. */
export const OLEADAS_NORTE: readonly OleadaDef[] = [
  w([Z], 15, 1),
  w([PER, Z], 30, 1, { bosses: ['zancudoLuminoso'] }),
  w([ZB], 50, 0.5, { events: ['enjambre'] }),
  w([GUA], 40, 0.25, { bosses: ['zancudoLuminoso'] }),
  w([GUA, CHO], 30, 1, { events: ['enjambre'] }),
  w([LOB], 10, 1, { bosses: ['basiliscoCofre'], events: ['flores'] }),
  w([PER, LOB], 20, 0.5, { events: ['enjambre'] }),
  w([ZB, LOC], 80, 0.5, { bosses: ['zancudoLuminoso'], events: ['enjambre'] }),
  w([PER], 100, 1.5, { bosses: ['joteJefe'] }),
  w([JOT, PER], 30, 0.5, { bosses: ['zancudoPlateado'] }),
  w([LOB, LOC], 10, 0.5, { bosses: ['basiliscoJefe'], events: ['flores'] }),
  w([GUA], 300, 0.1, { bosses: ['basiliscoCofre'] }),
  w([PUM, CHO, GUA], 20, 0.25, { bosses: ['zancudoLuminoso'] }),
  w([PUM, CHO], 150, 0.5, { events: ['fantasmas'] }),
  w([JOT, PUM], 20, 0.1, { bosses: ['zancudoPlateado'] }),
  w([PUM, JOT, LOB], 100, 0.1, { bosses: ['pumaJefe'], events: ['flores'] }),
  w([BAS, LOB, LOC], 100, 0.1, { bosses: ['zancudoLuminoso'] }),
  w([CAM], 20, 1),
  w([CAM, LOB], 60, 0.5, { bosses: ['zancudoPlateado'] }),
  w([CAM, LOC], 100, 0.5),
  w([CAM, LOB, JOT], 100, 0.1, { bosses: ['momiaMayor'], events: ['enjambre'] }),
  w([FLO, MIC, ZB], 300, 0.1, { bosses: ['basiliscoCofre'] }),
  w([FLO, CAM], 200, 0.1, { bosses: ['zancudoLuminoso'] }),
  w([FLO, CAM, MIC], 300, 0.1, { bosses: ['zancudoPlateado'] }),
  w([FLO, CAM, MIC], 300, 0.1, { bosses: ['zancudoPlateado'] }),
  w([MIC], 100, 0.1, { stageBoss: { id: 'alicanto', hpPerLevel: 150 } }),
  w([MIC, FLO], 150, 0.1),
  w([CAM, LOC, JOT], 300, 0.1, { events: ['enjambre'] }),
  w([CAM, LOC, JOT], 300, 0.1, { events: ['enjambre'] }),
  w([CAM, LOC, JOT], 300, 0.1, { events: ['enjambre'] }),
];
