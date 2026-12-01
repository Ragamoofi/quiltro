import { PERSONAJES, PLAYER_BASE, type CharacterDef } from '../data/personajes.ts';
import type { MetaBonus } from '../meta/progress.ts';
import { defaultSettings, type Settings } from '../meta/save.ts';
import { nivelDef } from '../data/niveles.ts';
import type { BaseMods } from './build.ts';

/** What a run starts with: the chosen character, La Cucha's upgrades and the bandana. */
export interface Loadout {
  character: CharacterDef;
  meta: MetaBonus;
  bandana: string;
  /** Achievements already earned (so they are not announced again). */
  known: readonly string[];
  settings: Settings;
  /** Tutorial tips already shown. */
  tipsShown: readonly string[];
  /** Fase 11.6: index of the pasaje (difficulty) of this trip. */
  pasaje: number;
  /** Which of the five levels (1 = Norte Grande). */
  nivel: number;
}

export const NO_META: MetaBonus = {
  maxHp: 0,
  armor: 0,
  speedMult: 0,
  damageMult: 0,
  pickupMult: 0,
  cooldownMult: 0,
  startingKites: 0,
  luck: 0,
  rerolls: 0,
  cards: 0,
  revives: 0,
  lucasMult: 0,
  critChance: 0,
  xpMult: 0,
};

export function defaultLoadout(): Loadout {
  return { character: PERSONAJES[0] as CharacterDef, meta: NO_META, bandana: 'b', known: [], settings: defaultSettings(), tipsShown: [], pasaje: 0, nivel: 1 };
}

/** Character traits + permanent upgrades as the build's starting bonuses. */
export function baseMods(l: Loadout): BaseMods {
  const c = l.character.mods;
  return {
    // The stage's own bonus (the document: more movement and more gold in the later stages).
    speedMult: l.meta.speedMult + ((c.speedMult ?? 1) - 1) + nivelDef(l.nivel ?? 1).mov,
    armor: l.meta.armor + (c.armor ?? 0),
    maxHp: l.meta.maxHp + ((c.maxHp ?? PLAYER_BASE.maxHp) - PLAYER_BASE.maxHp),
    areaMult: (c.areaMult ?? 1) - 1,
    damageMult: l.meta.damageMult + (c.damageMult ?? 0),
    cooldownMult: l.meta.cooldownMult + (c.cooldownMult ?? 0),
    pickupMult: l.meta.pickupMult + (c.pickupMult ?? 0),
    critChance: (c.critBonus ?? 0) + l.meta.critChance,
    startingKites: l.meta.startingKites,
    xpMult: l.meta.xpMult + (c.xpMult ?? 0),
    guauCooldownMult: c.guauCooldownMult ?? 0,
    shieldEvery: c.shieldEvery ?? 0,
    projSpeedMult: c.projSpeedMult ?? 0,
    durationMult: c.durationMult ?? 0,
    regen: c.regen ?? 0,
    curse: c.curse ?? 0,
    greed: (c.greed ?? 0) + nivelDef(l.nivel ?? 1).oro,
    projectiles: c.projectiles ?? 0,
    growth: c.growth ?? [],
  };
}
