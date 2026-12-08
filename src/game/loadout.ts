import { PERSONAJES, PLAYER_BASE, type CharacterDef } from '../data/personajes.ts';
import type { MetaBonus } from '../meta/progress.ts';
import { defaultSettings, type Settings } from '../meta/save.ts';
import { MODO } from '../data/modos.ts';
import { nivelDef } from '../data/niveles.ts';
import { HORA_PUNTA_BONOS } from '../data/pasajes.ts';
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
  /** Minutes the level lasts (30, 20 or 15): the waves, bosses and events are squeezed into it. */
  duracion?: number;
  /** Superación del límite is open (every level has Hora punta). */
  limite?: boolean;
  /** Fase 12.9: the trip mode (normal, acelerado, inverso, infinito). */
  modo?: string;
  /** Fase 12.9: the arcanas the player has unlocked (one is chosen at the start, others at minutes 11 and 21). */
  arcanas: readonly string[];
  /** Permanent upgrade ranks bought: the more, the tougher the later enemies (data/balance.ts, RETO). */
  rangos?: number;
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
  regen: 0,
  areaMult: 0,
  projSpeedMult: 0,
  durationMult: 0,
  projectiles: 0,
  greed: 0,
  curse: 0,
  charm: 0,
  fever: 0,
  conservation: 0,
  disarm: 0,
  banishes: 0,
  skips: 0,
};

export function defaultLoadout(): Loadout {
  return { character: PERSONAJES[0] as CharacterDef, meta: NO_META, bandana: 'b', known: [], settings: defaultSettings(), tipsShown: [], pasaje: 0, nivel: 1, arcanas: [], duracion: 15 };
}

/** Character traits + permanent upgrades as the build's starting bonuses. */
export function baseMods(l: Loadout): BaseMods {
  const c = l.character.mods;
  // A trip saved before the document's upgrades has no such fields.
  const m = { ...NO_META, ...l.meta };
  const hora = l.pasaje >= 1 ? 1 : 0;
  return {
    // The stage's own bonus (the document: more movement and more gold in the later stages).
    speedMult: m.speedMult + ((c.speedMult ?? 1) - 1) + nivelDef(l.nivel ?? 1).mov + hora * HORA_PUNTA_BONOS.speedMult,
    armor: m.armor + (c.armor ?? 0),
    maxHp: m.maxHp + ((c.maxHp ?? PLAYER_BASE.maxHp) - PLAYER_BASE.maxHp),
    areaMult: (c.areaMult ?? 1) - 1 + m.areaMult,
    damageMult: m.damageMult + (c.damageMult ?? 0),
    cooldownMult: m.cooldownMult + (c.cooldownMult ?? 0),
    pickupMult: m.pickupMult + (c.pickupMult ?? 0),
    critChance: (c.critBonus ?? 0) + m.critChance,
    startingKites: m.startingKites,
    xpMult: m.xpMult + (c.xpMult ?? 0) + (l.modo === 'acelerado' ? MODO.acelerado.xp : 0),
    guauCooldownMult: c.guauCooldownMult ?? 0,
    shieldEvery: c.shieldEvery ?? 0,
    projSpeedMult: (c.projSpeedMult ?? 0) + m.projSpeedMult + hora * HORA_PUNTA_BONOS.projSpeedMult,
    durationMult: (c.durationMult ?? 0) + m.durationMult,
    regen: (c.regen ?? 0) + m.regen,
    curse: (c.curse ?? 0) + m.curse,
    greed: (c.greed ?? 0) + nivelDef(l.nivel ?? 1).oro + m.greed + hora * HORA_PUNTA_BONOS.greed + (l.modo === 'inverso' ? MODO.inverso.greed : 0),
    projectiles: (c.projectiles ?? 0) + m.projectiles,
    charm: m.charm,
    fever: m.fever,
    conservation: m.conservation,
    disarm: m.disarm,
    growth: c.growth ?? [],
  };
}
