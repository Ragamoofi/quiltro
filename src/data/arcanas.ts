/**
 * Fase 12.9 — Arcanas: trip modifiers, up to three per run (one at the start, the others at minutes
 * 11 and 21), picked among four. Each is opened by reaching level 50 with the character of the
 * document that carries it (or by surviving past minute 31 on a level). The rest of the document's
 * arcanas are still to come.
 */
export type ArcanaUnlock = { readonly kind: 'nivel50'; readonly personaje: string } | { readonly kind: 'minuto31'; readonly nivel: number };

export interface ArcanaDef {
  readonly id: string;
  /** i18n keys under `arcanas.<id>` (nombre, efecto). */
  readonly i18n: string;
  readonly unlock: ArcanaUnlock;
}

export const ARCANAS: readonly ArcanaDef[] = [
  { id: 'principio', i18n: 'arcanas.principio', unlock: { kind: 'nivel50', personaje: 'quiltro' } },
  { id: 'tajo', i18n: 'arcanas.tajo', unlock: { kind: 'nivel50', personaje: 'puma' } },
  { id: 'despertar', i18n: 'arcanas.despertar', unlock: { kind: 'nivel50', personaje: 'gato' } },
  { id: 'linaje', i18n: 'arcanas.linaje', unlock: { kind: 'nivel50', personaje: 'capibara' } },
  { id: 'santuario', i18n: 'arcanas.santuario', unlock: { kind: 'minuto31', nivel: 3 } },
  { id: 'cuadro', i18n: 'arcanas.cuadro', unlock: { kind: 'nivel50', personaje: 'pudu' } },
  { id: 'bugalu', i18n: 'arcanas.bugalu', unlock: { kind: 'nivel50', personaje: 'pinguino' } },
  { id: 'caos', i18n: 'arcanas.caos', unlock: { kind: 'nivel50', personaje: 'condor' } },
  { id: 'princesa', i18n: 'arcanas.princesa', unlock: { kind: 'nivel50', personaje: 'caleuchito' } },
  { id: 'zarabanda', i18n: 'arcanas.zarabanda', unlock: { kind: 'minuto31', nivel: 2 } },
  { id: 'estacion', i18n: 'arcanas.estacion', unlock: { kind: 'nivel50', personaje: 'vizcacha' } },
  { id: 'ritmo', i18n: 'arcanas.ritmo', unlock: { kind: 'minuto31', nivel: 1 } },
  { id: 'fauces', i18n: 'arcanas.fauces', unlock: { kind: 'nivel50', personaje: 'monito' } },
];

/** Seconds at which each arcana is offered (the first at the start). */
export const ARCANA_AT = [1, 660, 1260] as const;
