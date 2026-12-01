/**
 * Weapon at its maximum level + its passive → evolution at the next Caja del Almacén (the document's
 * recipes). `also` is a second passive; with `maxed` the passives must be at their maximum level.
 * An empty passive means the weapon needs none.
 */
export interface EvolutionDef {
  readonly id: string;
  /** i18n key under `evoluciones.` */
  readonly nameKey: string;
  readonly weapon: string;
  readonly trait: string;
  readonly also?: string;
  readonly maxed?: boolean;
  /** Free-form numbers the evolution system reads. */
  readonly params: Readonly<Record<string, number>>;
}

export const EVOLUCIONES: readonly EvolutionDef[] = [
  {
    id: 'cieloDelDieciocho',
    nameKey: 'evoluciones.cieloDelDieciocho',
    weapon: 'volantin',
    trait: 'sobremesa',
    params: { kites: 8, healPerKill: 1, cuecaSeconds: 20 },
  },
  { id: 'trompoTornado', nameKey: 'evoluciones.trompoTornado', weapon: 'trompo', trait: 'vuelto', params: {} },
  { id: 'apagon', nameKey: 'evoluciones.apagon', weapon: 'cables', trait: 'laJauria', params: {} },
  { id: 'carnaval', nameKey: 'evoluciones.carnaval', weapon: 'chaya', trait: 'pataDePerro', params: {} },
  {
    id: 'anoNuevoEnValpo',
    nameKey: 'evoluciones.anoNuevoEnValpo',
    weapon: 'fuegos',
    trait: 'choro',
    params: { extraRockets: 3 },
  },
  { id: 'persigueAutos', nameKey: 'evoluciones.persigueAutos', weapon: 'rayuela', trait: 'cachai', params: {} },
  { id: 'canicaReina', nameKey: 'evoluciones.canicaReina', weapon: 'bolitas', trait: 'chalequito', params: {} },
  { id: 'emboqueEterno', nameKey: 'evoluciones.emboqueEterno', weapon: 'emboque', trait: 'cachana', params: {} },
  { id: 'elasticoSinFin', nameKey: 'evoluciones.elasticoSinFin', weapon: 'elastico', trait: 'alTiro', params: {} },
  { id: 'rondaDeLaManada', nameKey: 'evoluciones.rondaDeLaManada', weapon: 'ronda', trait: 'hambreDeLunes', params: {} },
  { id: 'asadoDeDomingo', nameKey: 'evoluciones.asadoDeDomingo', weapon: 'choripan', trait: 'colaAlegre', params: {} },
  { id: 'cuecaBrava', nameKey: 'evoluciones.cuecaBrava', weapon: 'pandero', trait: 'laOnce', params: {} },
  { id: 'cacerolazo', nameKey: 'evoluciones.cacerolazo', weapon: 'cacerola', trait: 'mate', params: {} },
  { id: 'tresMarias', nameKey: 'evoluciones.tresMarias', weapon: 'boleadora', trait: '', params: {} },
  { id: 'sopaipillaPasada', nameKey: 'evoluciones.sopaipillaPasada', weapon: 'sopaipillaCaliente', trait: 'olfato', params: {} },
  { id: 'aullidoDeLas12', nameKey: 'evoluciones.aullidoDeLas12', weapon: 'guau', trait: 'manadaChica', also: 'colmillo', maxed: true, params: {} },
];
