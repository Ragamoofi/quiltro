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
  /** A union: this weapon and `union` (both at their maximum) fuse into the weapon `result`. */
  readonly union?: string;
  readonly result?: string;
  /** The other weapon of the union must already have evolved (instead of being at its maximum level). */
  readonly unionEvolved?: boolean;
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
  { id: 'animitaMilagrosa', nameKey: 'evoluciones.animitaMilagrosa', weapon: 'animita', trait: 'malDeOjo', params: {} },
  { id: 'animaDelCaracu', nameKey: 'evoluciones.animaDelCaracu', weapon: 'caracu', trait: '', params: {} },
  { id: 'granRuedaDeCuetes', nameKey: 'evoluciones.granRuedaDeCuetes', weapon: 'cuete', trait: '', params: {} },
  { id: 'carrozaAlegorica', nameKey: 'evoluciones.carrozaAlegorica', weapon: 'carretilla', trait: '', params: {} },
  { id: 'lluviaDeEstrellas', nameKey: 'evoluciones.lluviaDeEstrellas', weapon: 'polvoDeEstrellas', trait: '', params: {} },
  { id: 'mortaja', nameKey: 'evoluciones.mortaja', weapon: 'escapulario', trait: 'chasquilla', params: {} },
  { id: 'parvadaDeQueltehues', nameKey: 'evoluciones.parvadaDeQueltehues', weapon: 'queltehues', trait: 'laOnce', params: {} },
  { id: 'tormentaDePerdigones', nameKey: 'evoluciones.tormentaDePerdigones', weapon: 'perdigones', trait: 'colaAlegre', params: {} },
  { id: 'procesionDeLuces', nameKey: 'evoluciones.procesionDeLuces', weapon: 'luzMala', trait: 'siesta', params: {} },
  { id: 'cuecaDeHielo', nameKey: 'evoluciones.cuecaDeHielo', weapon: 'cuecaHelada', trait: 'pataDePerro', params: {} },
  { id: 'abrazoDeLaPachamama', nameKey: 'evoluciones.abrazoDeLaPachamama', weapon: 'pachamama', trait: 'gorroDeLana', params: {} },
  { id: 'tormentaDeNeon', nameKey: 'evoluciones.tormentaDeNeon', weapon: 'neon', trait: 'alTiro', params: {} },
  { id: 'piedrasDeLaMachi', nameKey: 'evoluciones.piedrasDeLaMachi', weapon: 'piedraDeLaMachi', trait: 'cascabel', params: {} },
  { id: 'gritoDeGuerra', nameKey: 'evoluciones.gritoDeGuerra', weapon: 'lanzaDeToqui', trait: 'cachana', params: {} },
  { id: 'conjuroMayor', nameKey: 'evoluciones.conjuroMayor', weapon: 'conjuro', trait: 'sobremesa', params: {} },
  { id: 'cenizasDelFogon', nameKey: 'evoluciones.cenizasDelFogon', weapon: 'fogon', trait: 'poncho', params: {} },
  { id: 'palomaVandala', nameKey: 'evoluciones.palomaVandala', weapon: 'palomaBlanca', trait: '', union: 'alasDeJote', result: 'palomaVandala', params: {} },
  { id: 'rayosDeLaFiera', nameKey: 'evoluciones.rayosDeLaFiera', weapon: 'fiera', trait: 'siesta', union: 'gorrion', result: 'rayosDeLaFiera', params: {} },
  { id: 'torbellino', nameKey: 'evoluciones.torbellino', weapon: 'puelche', trait: '', union: 'pandero', unionEvolved: true, result: 'torbellino', params: {} },
  { id: 'jurelazo', nameKey: 'evoluciones.jurelazo', weapon: 'pescado', trait: '', result: 'jurelazo', params: {} },
  { id: 'merluzamoto', nameKey: 'evoluciones.merluzamoto', weapon: 'jurelazo', trait: '', result: 'merluzamoto', params: {} },
  { id: 'reinetaDivina', nameKey: 'evoluciones.reinetaDivina', weapon: 'merluzamoto', trait: '', result: 'reinetaDivina', params: {} },
  { id: 'congrioGigante', nameKey: 'evoluciones.congrioGigante', weapon: 'reinetaDivina', trait: '', result: 'congrioGigante', params: {} },
  { id: 'pescaderiaInsuperable', nameKey: 'evoluciones.pescaderiaInsuperable', weapon: 'congrioGigante', trait: '', result: 'pescaderiaInsuperable', params: {} },
];
