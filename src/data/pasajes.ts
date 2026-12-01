/**
 * Fase 12.9 — Hora punta is the document's Híper mode: it opens, level by level, by beating the boss
 * of minute 25, and makes the stage faster, fuller and richer. The dog also runs faster (+70 %), throws
 * faster (+20 %) and finds more lucas (+50 %): see `horaPuntaBonos`.
 */
export interface PasajeDef {
  readonly id: 'normal' | 'horaPunta';
  /** i18n keys under `pasajes.<id>` (nombre, desc). */
  readonly i18n: string;
  /** Multipliers on enemy life, enemy damage, enemy speed, enemies per second and the lucas the trip pays. */
  readonly hp: number;
  readonly damage: number;
  readonly speed: number;
  readonly spawn: number;
  readonly lucas: number;
}

/** The pasaje of the trip being played: a copy the modes can change as the trip goes on. */
export type PasajeEnCurso = { -readonly [K in keyof PasajeDef]: PasajeDef[K] };

export const PASAJES: readonly PasajeDef[] = [
  { id: 'normal', i18n: 'pasajes.normal', hp: 1, damage: 1, speed: 1, spawn: 1, lucas: 1 },
  { id: 'horaPunta', i18n: 'pasajes.horaPunta', hp: 1, damage: 1, speed: 1.3, spawn: 1.25, lucas: 1 },
];

/** What Hora punta gives the dog (the document: +70 % movement, +20 % projectiles, +50 % gold). */
export const HORA_PUNTA_BONOS = { speedMult: 0.7, projSpeedMult: 0.2, greed: 0.5 } as const;

export const NORMAL_PASAJE = PASAJES[0] as PasajeDef;

/** The pasaje at an index, clamped to the ones that exist. */
export function pasajeAt(index: number): PasajeDef {
  return PASAJES[Math.max(0, Math.min(PASAJES.length - 1, Math.floor(index)))] ?? NORMAL_PASAJE;
}

/** How many pasajes can be chosen on a level: Hora punta once its minute-25 boss has fallen there. */
export function pasajesOpen(hiperNiveles: readonly number[] | undefined, nivel: number): number {
  return hiperNiveles?.includes(nivel) ? PASAJES.length : 1;
}
