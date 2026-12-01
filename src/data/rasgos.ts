/** Traits (pasivas). Effect per level, up to 5 (GDD "Rasgos"). */
export interface TraitEffect {
  /** Multipliers as fractions: 0.08 = +8 %. */
  readonly speedMult?: number;
  readonly armor?: number;
  readonly maxHp?: number;
  /** HP per second. */
  readonly regen?: number;
  readonly areaMult?: number;
  readonly damageMult?: number;
  readonly cooldownMult?: number;
  readonly pickupMult?: number;
  /** Extra projectiles for all weapons, only at the listed levels. */
  readonly projectilesAtLevels?: readonly number[];
  /** Added to the critical chance (0.05 = +5 points). */
  readonly critChance?: number;
  /** Speed bonus for 2 s after every enemy taken down (Cola alegre). */
  readonly killHaste?: number;
  /** HP per second while standing still (Siesta). */
  readonly restRegen?: number;
  /** Extra experience from food (Hambre de lunes). */
  readonly xpMult?: number;
  /** Cascabel: each point widens the ring in which enemies are pushed away. */
  readonly bell?: number;
  /** Mate: HP healed for every piece of food picked up. */
  readonly foodHeal?: number;
  /** Poncho: fraction of the damage from enemy projectiles that does not get through. */
  readonly shotArmor?: number;
  /** Chasquilla: added to the critical multiplier (2 → 2,2…). */
  readonly critDamage?: number;
  /** Gorro de lana: seconds of invulnerability added after a hit. */
  readonly invulnerability?: number;
  /** Cuchara de palo: fraction added to the knockback of every hit. */
  readonly knockMult?: number;
  /** Cachaña: luck, makes the rarer cards show up more often. */
  readonly luck?: number;
  /** Vuelto: more lucas from the trip (0,1 = +10 %). */
  readonly greed?: number;
  /** Mal de ojo: more and tougher enemies, and so more food (0,1 = +10 %). */
  readonly curse?: number;
  /** Espina de cactus: damage thrown back at whatever is near when the dog is hit. */
  readonly thorns?: number;
  /** Cinta roja: share of the enemies that arrive unable to hurt (0,03 = 3 %). */
  readonly disarm?: number;
  /** Sobremesa: longer lasting weapon effects. */
  readonly durationMult?: number;
  /** La yapa: chance of keeping the use when rerolling, banishing or skipping. */
  readonly conservation?: number;
  /** Manada chica: one more friendly dog (bites on its own) at each listed level. */
  readonly petsAtLevels?: readonly number[];
}

export interface TraitDef {
  readonly id: string;
  /** i18n keys under `rasgos.<id>` (nombre, carta). */
  readonly i18n: string;
  readonly maxLevel: number;
  /** How often it shows up among the new cards (1 = as usual): utility passives are rarer. */
  readonly weight?: number;
  readonly perLevel: TraitEffect;
}

export const MAX_TRAITS = 4;

export const RASGOS: readonly TraitDef[] = [
  { id: 'pataDePerro', i18n: 'rasgos.pataDePerro', maxLevel: 5, perLevel: { speedMult: 0.08 } },
  { id: 'chalequito', i18n: 'rasgos.chalequito', maxLevel: 5, perLevel: { armor: 1 } },
  { id: 'laOnce', i18n: 'rasgos.laOnce', maxLevel: 5, perLevel: { maxHp: 20, regen: 0.3 } },
  { id: 'cachai', i18n: 'rasgos.cachai', maxLevel: 5, perLevel: { areaMult: 0.1 } },
  { id: 'choro', i18n: 'rasgos.choro', maxLevel: 5, perLevel: { damageMult: 0.1 } },
  { id: 'laJauria', i18n: 'rasgos.laJauria', maxLevel: 5, perLevel: { projectilesAtLevels: [2, 4] } },
  { id: 'alTiro', i18n: 'rasgos.alTiro', maxLevel: 5, perLevel: { cooldownMult: -0.08 } },
  { id: 'olfato', i18n: 'rasgos.olfato', maxLevel: 5, perLevel: { pickupMult: 0.25 } },
  // Fase 9.5
  { id: 'colmillo', i18n: 'rasgos.colmillo', maxLevel: 5, perLevel: { critChance: 0.05 } },
  { id: 'colaAlegre', i18n: 'rasgos.colaAlegre', maxLevel: 5, perLevel: { killHaste: 0.06 } },
  { id: 'siesta', i18n: 'rasgos.siesta', maxLevel: 5, perLevel: { restRegen: 1.5 } },
  { id: 'hambreDeLunes', i18n: 'rasgos.hambreDeLunes', maxLevel: 5, perLevel: { xpMult: 0.08 } },
  { id: 'cascabel', i18n: 'rasgos.cascabel', maxLevel: 5, perLevel: { bell: 1 } },
  { id: 'manadaChica', i18n: 'rasgos.manadaChica', maxLevel: 5, perLevel: { petsAtLevels: [1, 3, 5] } },
  // Fase 11.5
  { id: 'mate', i18n: 'rasgos.mate', maxLevel: 5, perLevel: { foodHeal: 0.04 } },
  { id: 'poncho', i18n: 'rasgos.poncho', maxLevel: 5, perLevel: { shotArmor: 0.12 } },
  { id: 'chasquilla', i18n: 'rasgos.chasquilla', maxLevel: 5, perLevel: { critDamage: 0.2 } },
  { id: 'gorroDeLana', i18n: 'rasgos.gorroDeLana', maxLevel: 5, perLevel: { invulnerability: 0.1 } },
  { id: 'cucharaDePalo', i18n: 'rasgos.cucharaDePalo', maxLevel: 5, perLevel: { knockMult: 0.15 } },
  { id: 'cachana', i18n: 'rasgos.cachana', maxLevel: 5, perLevel: { luck: 1.5 } },
  // Fase 12.1: the rest of the numbers a trip can grow.
  { id: 'vuelto', i18n: 'rasgos.vuelto', maxLevel: 5, weight: 0.7, perLevel: { greed: 0.1 } },
  { id: 'malDeOjo', i18n: 'rasgos.malDeOjo', maxLevel: 5, weight: 0.4, perLevel: { curse: 0.1 } },
  { id: 'sobremesa', i18n: 'rasgos.sobremesa', maxLevel: 5, weight: 1, perLevel: { durationMult: 0.1 } },
];
