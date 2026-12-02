/** La Cucha: permanent upgrades and idle neighbours (GDD "Meta incremental"). */
export interface UpgradeEffect {
  readonly maxHp?: number;
  readonly armor?: number;
  readonly speedMult?: number;
  readonly damageMult?: number;
  readonly pickupMult?: number;
  readonly cooldownMult?: number;
  readonly startingKites?: number;
  readonly luck?: number;
  readonly rerolls?: number;
  readonly cards?: number;
  readonly revives?: number;
  readonly lucasMult?: number;
  /** Fase 12.5: the rest of the document's permanent upgrades. */
  readonly regen?: number;
  readonly areaMult?: number;
  readonly projSpeedMult?: number;
  readonly durationMult?: number;
  readonly projectiles?: number;
  readonly greed?: number;
  readonly curse?: number;
  readonly charm?: number;
  readonly fever?: number;
  readonly conservation?: number;
  readonly disarm?: number;
  readonly banishes?: number;
  readonly xpMult?: number;
  readonly skips?: number;
}

export interface UpgradeDef {
  readonly id: string;
  /** Pillar it belongs to (same four as the in-run pillars: garra, aguante, olfato, barrio). */
  readonly pillar: string;
  /** i18n key under `cucha.` */
  readonly nameKey: string;
  /** What is drawn inside the Cucha. */
  readonly object: string;
  readonly maxLevel: number;
  readonly baseCost: number;
  readonly perLevel: UpgradeEffect;
}

/**
 * The document's permanent upgrades: its ranks, its effect per rank and its starting price
 * (the price of each rank follows the document's formula, see meta/progress.ts). Those with an
 * `object` are drawn in the yard; the others only have their row in the panel.
 */
const M = (id: string, pillar: string, object: string, maxLevel: number, baseCost: number, perLevel: UpgradeEffect): UpgradeDef => ({ id, pillar, nameKey: `cucha.${id}`, object, maxLevel, baseCost, perLevel });

export const MEJORAS: readonly UpgradeDef[] = [
  // Garra: what hurts.
  M('huesoDeCaracu', 'garra', 'hueso', 5, 200, { damageMult: 0.05 }),
  M('collarNuevo', 'garra', 'collar', 2, 900, { cooldownMult: -0.025 }),
  M('area', 'garra', '', 2, 300, { areaMult: 0.05 }),
  M('velProyectil', 'garra', '', 2, 300, { projSpeedMult: 0.1 }),
  M('duracion', 'garra', '', 2, 300, { durationMult: 0.15 }),
  M('volantinExtra', 'garra', 'volantinPared', 1, 5000, { projectiles: 1 }),
  M('omnipotencia', 'garra', '', 5, 1000, { damageMult: 0.02, areaMult: 0.02, projSpeedMult: 0.02, durationMult: 0.02 }),
  M('maldicion', 'garra', '', 5, 1666, { curse: 0.1 }),
  // Aguante: staying alive.
  M('platoLleno', 'aguante', 'plato', 3, 200, { maxHp: 11 }),
  M('frazada', 'aguante', 'frazada', 3, 600, { armor: 1 }),
  M('regeneracion', 'aguante', '', 5, 200, { regen: 0.1 }),
  M('segundaVida', 'aguante', 'medalla', 1, 10000, { revives: 1 }),
  M('desarme', 'aguante', '', 5, 10, { disarm: 0.03 }),
  M('conservacion', 'aguante', '', 5, 500, { conservation: 0.1 }),
  // Olfato: reaching things and growing.
  M('narizHumeda', 'olfato', 'cuadroNariz', 2, 300, { pickupMult: 0.25 }),
  M('pelota', 'olfato', 'pelota', 2, 600, { speedMult: 0.05 }),
  M('buenaOnda', 'olfato', 'herradura', 3, 600, { luck: 2 }),
  M('crecimiento', 'olfato', '', 5, 900, { xpMult: 0.03 }),
  M('encanto', 'olfato', '', 5, 10000, { charm: 20 }),
  M('fiebre', 'olfato', '', 5, 50000, { fever: 0.05 }),
  // Barrio: gold and choices.
  M('cuentaRut', 'barrio', 'chanchito', 5, 200, { greed: 0.1 }),
  M('otraMano', 'barrio', 'naipe', 5, 1000, { rerolls: 2 }),
  M('desterrar', 'barrio', '', 5, 100, { banishes: 2 }),
  M('saltar', 'barrio', '', 5, 100, { skips: 2 }),
];

/**
 * Pillar perks: the levels bought in a pillar's three upgrades add up, and at 4 and 8 a permanent
 * bonus wakes up (only the highest tier counts). Small on purpose: they stack with the upgrades.
 */
export const CUCHA_PILAR_NIVELES: readonly number[] = [];

export interface PillarPerk {
  readonly critChance?: number;
  readonly maxHp?: number;
  readonly xpMult?: number;
  readonly lucasMult?: number;
}

export const CUCHA_PILARES: readonly {
  readonly id: string;
  /** i18n key (nombre, bono1, bono2) under `cucha.pilares.`. */
  readonly i18n: string;
  /** Palette char of the tab. */
  readonly color: string;
  readonly tiers: readonly PillarPerk[];
}[] = [
  { id: 'garra', i18n: 'cucha.pilares.garra', color: 'r', tiers: [] },
  { id: 'aguante', i18n: 'cucha.pilares.aguante', color: 'T', tiers: [] },
  { id: 'olfato', i18n: 'cucha.pilares.olfato', color: 'A', tiers: [] },
  { id: 'barrio', i18n: 'cucha.pilares.barrio', color: 'b', tiers: [] },
];

export interface NeighbourDef {
  readonly id: string;
  /** i18n key under `vecinos.` */
  readonly nameKey: string;
  /** Lucas to befriend. 0 = available from the start. Placeholder costs, tuned in Phase 4. */
  readonly cost: number;
  /** Lucas per hour this neighbour adds. */
  readonly lucasPerHour: number;
}

export const VECINOS: readonly NeighbourDef[] = [
  { id: 'almacen', nameKey: 'vecinos.almacen', cost: 0, lucasPerHour: 10 },
  { id: 'conserje', nameKey: 'vecinos.conserje', cost: 250, lucasPerHour: 8 },
  { id: 'feria', nameKey: 'vecinos.feria', cost: 600, lucasPerHour: 10 },
  { id: 'tiaOnce', nameKey: 'vecinos.tiaOnce', cost: 1200, lucasPerHour: 12 },
];

/**
 * Huevos de oro (the document): a random permanent bonus for one character, bought from the
 * merchant. Each egg gives one of these (the number is the amount added).
 */
export const HUEVO_PRECIO = 10_000;
export const HUEVOS: readonly UpgradeEffect[] = [
  { maxHp: 1 },
  { regen: 0.1 },
  { armor: 0.1 },
  { projectiles: 0.1 },
  { revives: 0.1 },
  { rerolls: 0.1 },
  { damageMult: 0.01 },
  { areaMult: 0.01 },
  { projSpeedMult: 0.01 },
  { durationMult: 0.01 },
  { speedMult: 0.01 },
  { xpMult: 0.01 },
  { greed: 0.01 },
  { cooldownMult: -0.005 },
  { pickupMult: 0.3 },
  { skips: 0.2 },
  { banishes: 0.2 },
];

export const IDLE = {
  /** Hours of production stored while away. */
  maxHours: 8,
  /** Idle never yields more than this fraction of a good run. */
  maxFractionOfGoodRun: 0.3,
} as const;
