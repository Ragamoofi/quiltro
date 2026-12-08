/**
 * Balance formulas and global numbers from the GDD. Pure functions, covered by tests.
 * `t` is always minutes since the start of the run.
 */
import { KM_PER_MINUTE } from './zonas.ts';

/**
 * The GDD's pixel distances and speeds read like a ~800×450 view; the game
 * renders at 480×270. Every px value from the data files (speeds, radii,
 * orbits) is multiplied by this so proportions match the design.
 * Tunable live from the F1 panel.
 */
export const TUNING = {
  worldScale: 0.6,
};

/** px value from the GDD → native pixels. */
export function px(value: number): number {
  return value * TUNING.worldScale;
}

/**
 * XP needed to go from `level` to `level + 1` (the document's curve): 5 for level 2, +10 per level
 * up to 19, an extra 600 at 20, +13 from 21 to 39, an extra 2.400 at 40 and +16 from 41 on.
 */
export function xpToNext(level: number): number {
  const l = Math.max(1, Math.floor(level));
  if (l < 20) return 5 + 10 * (l - 1);
  if (l === 20) return 795;
  if (l < 40) return 195 + 13 * (l - 20);
  if (l === 40) return 455 + 2400;
  return 455 + 16 * (l - 40);
}

/** Extra Growth while crossing the two walls: +100 % at levels 20 and 40, until the next level. */
export function wallGrowth(level: number): number {
  return level === 20 || level === 40 ? 1 : 0;
}

/** Enemies spawned per second: 1,5 + 0,6·t + 0,05·t². */
export function spawnPerSecond(t: number): number {
  return 1.5 + 0.6 * t + 0.05 * t * t;
}

/**
 * Fase 12: as in the document, enemies do not grow tougher with the clock; the difficulty comes
 * from the waves. Kept as functions until the per-minute waves replace this director.
 */
export function enemyHpMult(_t: number): number {
  return 1;
}

export function enemyDamageMult(t: number): number {
  // A softer start: half the bite at the beginning, the full one from minute 4. New players died here.
  return Math.min(1, 0.5 + t / 8);
}

/**
 * Extra toughness past the opening, so the trip keeps resisting: for a dog with many permanent
 * upgrades, and in Santiago, which was much easier than its neighbours. It never touches the first
 * minutes. Times are minutes of the 30-minute wave table (in a 15-minute trip, half of that).
 */
export const RETO = {
  desde: 8,
  hasta: 16,
  /** Ranks up to `libres` cost nothing; from there the extra grows until `tope`. */
  mejoras: { libres: 20, tope: 80, hp: 2, damage: 1 },
  niveles: { 2: { hp: 0.5, damage: 0.25 } } as Readonly<Record<number, { hp: number; damage: number }>>,
};

/** Multipliers on enemy life and damage at this minute of the wave table. */
export function reto(minuto: number, rangos: number, nivel: number): { hp: number; damage: number } {
  const rampa = Math.max(0, Math.min(1, (minuto - RETO.desde) / (RETO.hasta - RETO.desde)));
  const { libres, tope, hp, damage } = RETO.mejoras;
  const mejoras = Math.max(0, Math.min(1, (rangos - libres) / (tope - libres)));
  const n = RETO.niveles[nivel];
  return {
    hp: (1 + rampa * hp * mejoras) * (1 + rampa * (n?.hp ?? 0)),
    damage: (1 + rampa * damage * mejoras) * (1 + rampa * (n?.damage ?? 0)),
  };
}

export function kmAt(t: number): number {
  return t * KM_PER_MINUTE;
}

/**
 * Lucas at the end of a run: GDD formula (km/20 + enemigos/30 + 50 por jefe,
 * × Cuenta RUT) times LUCAS_SCALE. With the GDD values a run bought ~1
 * upgrade and 10 simulated runs never reached the final boss, so rewards are
 * doubled (Phase 4 balance).
 */
export const LUCAS_SCALE = 2;

export function lucasForRun(km: number, kills: number, bosses: number, lucasMult = 1): number {
  return Math.floor((km / 20 + kills / 30 + 50 * bosses) * lucasMult * LUCAS_SCALE);
}

/** The document's price of the next rank of a permanent upgrade (see meta/progress.ts). */
export function upgradeCost(initial: number, ranksOfThis: number, ranksInTotal: number): number {
  if (ranksInTotal === 0) return initial;
  return initial * (1 + ranksOfThis) + Math.floor(20 * 1.1 ** ranksInTotal);
}

export const ENEMY_CAP = { desktop: 300, mobile: 180 } as const;
/** Minutes with a "¡Te rodearon!" ring wave. */
export const RING_WAVES_MIN = [2, 5, 8, 11] as const;
/** Temblor event: once per run, at a random time in this range (minutes). */
export const TEMBLOR_WINDOW_MIN = [4, 10] as const;

export const FOOD = {
  sopaipilla: { xp: 1 },
  completo: { xp: 5 },
  chorrillana: { xp: 25 },
  /** Above this many on the floor, new drops merge into existing ones. */
  mergeAbove: 400,
} as const;

export const PICKUPS = {
  moteConHuesillo: { heal: 30 },
} as const;

export const LEVEL_UP = {
  slowMoScale: 0.3,
  slowMoSeconds: 0.4,
  cards: 3,
  startingRerolls: 2,
  /** Lucas for "Paso". */
  skipLucas: 0,
  /** Share of the next level's experience that "Paso" also gives. */
  skipXpShare: 0.2,
  /** Cards cannot be picked during this many seconds. */
  pickLockSeconds: 0.4,
  /** Delay between card entrances. */
  cardStaggerSeconds: 0.08,
} as const;

/**
 * `mult` scales trait cards. `weapon*` is what a weapon card of that rarity adds to the weapon
 * for good: damage (0,35 = +35 %), cooldown (−0,1 = 10 % faster, only weapons with a cooldown) and
 * `extra` (+1 projectile / chain, only weapons that have them). It used to be just +10/20/40 %
 * damage, which nobody noticed.
 */
export const RARITY = [
  { id: 'comun', chance: 0.7, mult: 1, weaponDamage: 0, weaponCooldown: 0, weaponExtra: 0 },
  { id: 'rara', chance: 0.22, mult: 1.5, weaponDamage: 0.15, weaponCooldown: 0, weaponExtra: 0 },
  { id: 'epica', chance: 0.07, mult: 2, weaponDamage: 0.35, weaponCooldown: -0.1, weaponExtra: 0 },
  { id: 'legendaria', chance: 0.01, mult: 3, weaponDamage: 0.7, weaponCooldown: -0.15, weaponExtra: 1 },
] as const;

/** Boxes, as the document's chests. */
export const CAJA = {
  spinSeconds: 2.5,
  /** Base odds of 5 and of 3 upgrades (rolled in that order, × luck); otherwise 1. */
  chance5: 0.03,
  chance3: 0.1,
  /** The first boxes of a brand-new save are always these. */
  primeras: [1, 1, 3, 1, 1, 5],
  /** Base lucas (before greed) by number of upgrades. */
  oro: { 1: [100, 200], 3: [300, 600], 5: [500, 1000] },
  /** A box evolves a weapon from this time on (and in the stage's very first minutes). */
  evolucionDesde: 600,
  primerCofreHasta: 120,
} as const;

export const FIRST_ZONE_BONUS_LUCAS = 100;
