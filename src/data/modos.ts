/**
 * Fase 12.9 — modes (the document's trip modifiers). They open with Hora punta: the first one when it is
 * open on one level, the second on three and the third on all five.
 *  - Acelerado: the clock runs twice as fast and experience is 25 % bigger.
 *  - Inverso: +200 % lucas, +20 % luck; enemies have +200 % life.
 *  - Infinito: no Pelada; every 30 minutes the waves start over with +100 % life, +50 % enemies and +25 % damage.
 */
export interface ModoDef {
  readonly id: 'normal' | 'acelerado' | 'inverso' | 'infinito';
  /** i18n keys under `modos.<id>` (nombre, desc). */
  readonly i18n: string;
  /** Levels with Hora punta needed to open it. */
  readonly req: number;
}

export const MODOS: readonly ModoDef[] = [
  { id: 'normal', i18n: 'modos.normal', req: 0 },
  { id: 'acelerado', i18n: 'modos.acelerado', req: 1 },
  { id: 'inverso', i18n: 'modos.inverso', req: 3 },
  { id: 'infinito', i18n: 'modos.infinito', req: 5 },
];

export const MODO = {
  acelerado: { clock: 2, xp: 0.25 },
  inverso: { greed: 2, luckPoints: 4, hp: 3 },
  infinito: { hp: 1, spawn: 0.5, damage: 0.25 },
} as const;

export function modoAt(id: string | undefined): ModoDef {
  return MODOS.find((m) => m.id === id) ?? (MODOS[0] as ModoDef);
}

/** How many modes can be chosen with this many levels of Hora punta. */
export function modosAbiertos(hiperNiveles: readonly number[] | undefined): number {
  const n = hiperNiveles?.length ?? 0;
  return MODOS.filter((m) => n >= m.req).length;
}
