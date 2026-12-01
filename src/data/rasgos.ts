/**
 * Passives: the 23 of the mechanics document, in its order, each with our Chilean name. Values,
 * maximum levels and rarity (the weight in the draw: 100 = 1) are the document's.
 * See docs/PLAN-FASE12.md for the equivalences.
 */
export interface TraitEffect {
  /** Fractions: 0.1 = +10 %. Might, area, movement, cooldown (negative), pickup radius. */
  readonly damageMult?: number;
  readonly areaMult?: number;
  readonly speedMult?: number;
  readonly cooldownMult?: number;
  readonly pickupMult?: number;
  readonly armor?: number;
  /** Share of the base life added. */
  readonly maxHpMult?: number;
  /** HP per second. */
  readonly regen?: number;
  /** Experience from food (Growth). */
  readonly xpMult?: number;
  /** Lucas (Greed). */
  readonly greed?: number;
  /** More and tougher enemies (Curse). */
  readonly curse?: number;
  /** Speed of what the weapons throw. */
  readonly projSpeedMult?: number;
  /** How long weapon effects last. */
  readonly durationMult?: number;
  /** Luck as a fraction of the 100 %. */
  readonly luck?: number;
  /** Extra projectiles for every weapon. */
  readonly projectiles?: number;
  /** Extra lives. */
  readonly revives?: number;
  /** Seconds of invulnerability after a hit. */
  readonly invulnerability?: number;
  /** Charm: flat increase of the enemies of a wave. */
  readonly charm?: number;
  /** Longer gold fever. */
  readonly fever?: number;
}

export interface TraitDef {
  readonly id: string;
  /** i18n keys under `rasgos.<id>` (nombre, carta). */
  readonly i18n: string;
  readonly maxLevel: number;
  /** Draw weight: the document's rarity divided by 100. */
  readonly weight: number;
  /** What each level adds… */
  readonly perLevel?: TraitEffect;
  /** …or what each level adds when they are not all the same (one entry per level). */
  readonly levels?: readonly TraitEffect[];
}

/** What taking `level` (1-based) of a passive adds. */
export function traitEffect(def: TraitDef, level: number): TraitEffect {
  return def.levels?.[level - 1] ?? def.perLevel ?? {};
}

/** Rings and medallions: nothing on the first level, the same bonus on the other eight. */
const ring = (e: TraitEffect): TraitEffect[] => [{}, ...Array.from({ length: 8 }, () => e)];
/** Caja de Torrona: +4 % at level 1, +3 % from 2 to 8, and a full curse at 9. */
const torrona = (v: number): TraitEffect => ({ damageMult: v, projSpeedMult: v, durationMult: v, areaMult: v });

const T = (id: string, weight: number, maxLevel: number, how: { perLevel?: TraitEffect; levels?: readonly TraitEffect[] }): TraitDef => ({
  id,
  i18n: `rasgos.${id}`,
  weight,
  maxLevel,
  ...how,
});

export const RASGOS: readonly TraitDef[] = [
  T('choro', 1, 5, { perLevel: { damageMult: 0.1 } }),
  T('chalequito', 1, 5, { perLevel: { armor: 1 } }),
  T('cachai', 1, 5, { perLevel: { areaMult: 0.1 } }),
  T('colaAlegre', 1, 5, { perLevel: { projSpeedMult: 0.1 } }),
  T('sobremesa', 1, 5, { perLevel: { durationMult: 0.1 } }),
  T('olfato', 1, 5, { perLevel: { pickupMult: 0.25 } }),
  T('cachana', 1, 5, { perLevel: { luck: 0.1 } }),
  T('laOnce', 0.9, 5, { perLevel: { maxHpMult: 0.2 } }),
  T('mate', 0.9, 5, { perLevel: { regen: 0.2 } }),
  T('hambreDeLunes', 0.7, 5, { perLevel: { xpMult: 0.08 } }),
  T('vuelto', 0.7, 5, { perLevel: { greed: 0.1 } }),
  T('alTiro', 0.5, 5, { perLevel: { cooldownMult: -0.08 } }),
  T('laJauria', 0.5, 2, { perLevel: { projectiles: 1 } }),
  T('pataDePerro', 0.5, 5, { perLevel: { speedMult: 0.1 } }),
  T('malDeOjo', 0.4, 5, { perLevel: { curse: 0.1 } }),
  T('siesta', 0.4, 2, { perLevel: { revives: 1 } }),
  T('poncho', 0.4, 9, { levels: [torrona(0.04), ...Array.from({ length: 7 }, () => torrona(0.03)), { curse: 1 }] }),
  T('gorroDeLana', 0.4, 5, { perLevel: { invulnerability: 0.05 } }),
  T('cascabel', 0.4, 5, { perLevel: { charm: 10, fever: 0.1 } }),
  T('manadaChica', 0.1, 9, { levels: ring({ durationMult: 0.05, areaMult: 0.05 }) }),
  T('colmillo', 0.1, 9, { levels: ring({ curse: 0.05 }) }),
  // The left medallion compounds: +5 % of life eight times is +47,7 %.
  T('chasquilla', 0.1, 9, { levels: [{}, ...Array.from({ length: 8 }, (_, i) => ({ regen: 0.1, maxHpMult: 1.05 ** (i + 1) - 1.05 ** i }))] }),
  T('cucharaDePalo', 0.1, 9, { levels: ring({ curse: 0.05 }) }),
];

/** Six weapons and six passives (the document's inventory). */
export const MAX_TRAITS = 6;
