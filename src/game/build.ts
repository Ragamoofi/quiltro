import type { Rng } from '../core/rng.ts';
import { ARMAS, MAX_WEAPONS, type DocStats, type WeaponDef, type WeaponLevelUp } from '../data/armas.ts';
import { RARITY } from '../data/balance.ts';
import { EVOLUCIONES, type EvolutionDef } from '../data/evoluciones.ts';
import { PLAYER_BASE, type CharacterGrowth } from '../data/personajes.ts';
import { PILARES } from '../data/pilares.ts';
import { MAX_TRAITS, RASGOS, traitEffect, type TraitDef, type TraitEffect } from '../data/rasgos.ts';

export type Rarity = (typeof RARITY)[number]['id'];

/** Totals of every passive bonus the dog has. Fractions: 0.1 = +10 %. */
export interface Stats {
  speedMult: number;
  armor: number;
  maxHp: number;
  regen: number;
  areaMult: number;
  damageMult: number;
  cooldownMult: number;
  pickupMult: number;
  /** Extra projectiles for every weapon (La jauría). */
  projectiles: number;
  /** 0..1 */
  critChance: number;
  /** Multiplier on the experience from food (Olfato pillar). */
  xpMult: number;
  /** Seconds between free shields, 0 = none (Aguante pillar). */
  shieldEvery: number;
  /** Speed bonus for 2 s after each enemy taken down (Cola alegre). */
  killHaste: number;
  /** HP per second while standing still (Siesta). */
  restRegen: number;
  /** Points of the Cascabel ring (0 = none). */
  bell: number;
  /** Friendly dogs that bite on their own (Manada chica). */
  pets: number;
  /** HP healed per piece of food (Mate). */
  foodHeal: number;
  /** Share of enemy projectile damage that is blocked (Poncho). */
  shotArmor: number;
  /** Added to the critical multiplier (Chasquilla). */
  critDamage: number;
  /** Seconds of invulnerability added after a hit (Gorro de lana). */
  invulnerability: number;
  /** Added to every hit's knockback (Cuchara de palo). */
  knockMult: number;
  /** Total luck as a multiplier: 1 = 100 %. Fourth card and own cards more often. */
  luck: number;
  /** Extra lucas (Vuelto). */
  greed: number;
  /** Extra enemy life and enemies per second (Mal de ojo). */
  curse: number;
  /** Damage thrown back around the dog when hit (Espina de cactus). */
  thorns: number;
  /** 0..0.5 of the enemies arrive harmless (Cinta roja). */
  disarm: number;
  /** Weapon effect duration (Sobremesa). */
  durationMult: number;
  /** 0..0.5 chance of keeping a reroll / banish / skip use. */
  conservation: number;
  /** Speed of what the weapons throw. */
  projSpeedMult: number;
  /** Share of the base life added on top. */
  maxHpMult: number;
  /** Extra lives from passives. */
  revives: number;
  /** Charm: more enemies. */
  charm: number;
  /** Longer gold fever. */
  fever: number;
}

/** Each point of luck (La Cucha, Cachaña) adds 5 % to the luck total. */
export const LUCK_PER_POINT = 0.05;
export const MAX_DISARM = 0.5;
export const MAX_CONSERVATION = 0.5;

/** Chance of a fourth card with a total luck `l` (1 = 100 %). */
export const fourthCardChance = (l: number): number => Math.max(0, 1 - 1 / Math.max(1, l));

/** Chance that one of the first two cards is something the dog already has (more often on even levels). */
export const ownCardChance = (l: number, level: number): number =>
  Math.max(0, Math.min(1, 1 + 0.3 * (level % 2 === 0 ? 2 : 1) - 1 / Math.max(1, l)));

/**
 * Bonuses that exist before the first card: La Cucha's upgrades and the
 * character's own traits. Fractions are added to the base 1.
 */
export interface BaseMods {
  speedMult: number;
  armor: number;
  maxHp: number;
  areaMult: number;
  damageMult: number;
  cooldownMult: number;
  pickupMult: number;
  critChance: number;
  /** Extra kites from "Volantín extra". */
  startingKites: number;
  /** Extra experience from food (Olfato pillar of La Cucha). */
  xpMult: number;
  /** The ¡GUAU! cooldown multiplier change (−0.2 = 20 % less). */
  guauCooldownMult: number;
  /** A free shield every this many seconds (0 = none). */
  shieldEvery: number;
  /** The document's character passives (Fase 12.6). */
  projSpeedMult: number;
  durationMult: number;
  regen: number;
  curse: number;
  greed: number;
  projectiles: number;
  charm: number;
  fever: number;
  conservation: number;
  disarm: number;
  /** Bonuses that grow with the character's level. */
  growth: readonly CharacterGrowth[];
}

export const NO_BASE_MODS: BaseMods = {
  speedMult: 0,
  armor: 0,
  maxHp: 0,
  areaMult: 0,
  damageMult: 0,
  cooldownMult: 0,
  pickupMult: 0,
  critChance: 0,
  startingKites: 0,
  xpMult: 0,
  guauCooldownMult: 0,
  shieldEvery: 0,
  projSpeedMult: 0,
  durationMult: 0,
  regen: 0,
  curse: 0,
  greed: 0,
  projectiles: 0,
  charm: 0,
  fever: 0,
  conservation: 0,
  disarm: 0,
  growth: [],
};

/** A weapon's numbers after its levels (the document's table) and the dog's passives. */
export interface WeaponNumbers {
  damage: number;
  count: number;
  cooldown: number;
  bounces: number;
  chains: number;
  duration: number;
  tick: number;
  slow: number;
  /** Radius or reach in px. */
  area: number;
  /** Multiplier on the speed of what is thrown. */
  speed: number;
  pierce: number;
  knockback: number;
  interval: number;
}

/** The document's numbers of a weapon at a level (or evolved), before the dog's passives. */
export function docStats(def: WeaponDef, level: number, evolved = false): Required<Omit<DocStats, 'crit'>> {
  const b = evolved && def.evolved ? def.evolved : def.base;
  const s = {
    damage: b.damage,
    cooldown: b.cooldown,
    count: b.count ?? 1,
    area: b.area ?? 1,
    speed: b.speed ?? 1,
    duration: b.duration ?? 0,
    pierce: b.pierce ?? Infinity,
    knockback: b.knockback ?? 1,
    interval: b.interval ?? 0,
    hitDelay: b.hitDelay ?? def.base.hitDelay ?? 0,
    limit: b.limit ?? def.base.limit ?? Infinity,
  };
  if (evolved && def.evolved) return s;
  for (let l = 2; l <= Math.min(level, def.maxLevel); l++) {
    const up = levelUp(def, l);
    s.damage += up.damage ?? 0;
    s.cooldown += up.cooldown ?? 0;
    s.count += up.count ?? 0;
    s.area += up.area ?? 0;
    s.speed += up.speed ?? 0;
    s.duration += up.duration ?? 0;
    s.pierce += up.pierce ?? 0;
    s.interval += up.interval ?? 0;
  }
  return s;
}

/** The document's limits of the multipliers. */
const MAX_DAMAGE_MULT = 10;
const MAX_AREA_MULT = 10;
const MAX_SPEED_MULT = 5;
const MAX_DURATION_MULT = 5;
const MAX_EXTRA_PROJECTILES = 10;

export interface OwnedWeapon {
  readonly def: WeaponDef;
  level: number;
  /** Extra damage from rare cards (0.1 = +10 %). */
  rarityBonus: number;
  /** Limit break (Superación del límite): times a maxed weapon was improved again. */
  limit?: number;
  /** Cooldown change from epic and legendary cards (−0.1 = 10 % faster). */
  cooldownBonus: number;
  /** Extra projectile / chain from legendary cards. */
  extra: number;
}

type Totals = { -readonly [K in keyof TraitEffect]-?: number };

export interface OwnedTrait {
  readonly def: TraitDef;
  level: number;
  /** Sum of the levels taken. */
  totals: Totals;
}

const emptyEffect = (): Totals => ({
  damageMult: 0,
  areaMult: 0,
  speedMult: 0,
  cooldownMult: 0,
  pickupMult: 0,
  armor: 0,
  maxHpMult: 0,
  regen: 0,
  xpMult: 0,
  greed: 0,
  curse: 0,
  projSpeedMult: 0,
  durationMult: 0,
  luck: 0,
  projectiles: 0,
  revives: 0,
  invulnerability: 0,
  charm: 0,
  fever: 0,
});

export type Offer =
  | { kind: 'evolution'; id: string; evolution: string; rarity: Rarity }
  | { kind: 'weapon'; id: string; rarity: Rarity; toLevel: number }
  | { kind: 'trait'; id: string; rarity: Rarity; toLevel: number }
  | { kind: 'heal'; rarity: Rarity }
  | { kind: 'lucas'; rarity: Rarity }
  | { kind: 'arcana'; id: string; rarity: Rarity };

/** Lowest a cooldown can go after every reduction. */
const MIN_COOLDOWN_MULT = 0.1;

/**
 * What the dog carries in this run: up to 4 weapons + ¡GUAU!, up to 4 traits.
 * Computes final numbers and the level-up offers. No rendering here.
 */
export class Build {
  readonly weapons: OwnedWeapon[] = [];
  readonly traits: OwnedTrait[] = [];
  readonly banished = new Set<string>();
  /** Weapon ids that have evolved. */
  readonly evolved = new Set<string>();
  /** Superación del límite: weapons at their maximum keep improving. */
  limitBreak = false;
  /** Time and walking, for the arcanas that swing with them. */
  clock = 0;
  moving = false;
  /** The arcanas taken in this trip. */
  readonly arcanas: string[] = [];
  /** The character's level in this trip (for its growing bonuses). */
  level = 1;
  /** "Buena onda": each point moves rarity odds toward the rare side. */
  luck = 0;

  readonly base: BaseMods;

  constructor(startingWeapon = 'volantin', base: BaseMods = NO_BASE_MODS) {
    this.base = base;
    this.addWeapon('guau');
    this.addWeapon(startingWeapon);
  }

  weapon(id: string): OwnedWeapon | undefined {
    return this.weapons.find((w) => w.def.id === id);
  }

  trait(id: string): OwnedTrait | undefined {
    return this.traits.find((t) => t.def.id === id);
  }

  get slotWeapons(): OwnedWeapon[] {
    return this.weapons.filter((w) => w.def.takesSlot);
  }

  private addWeapon(id: string): OwnedWeapon {
    const def = ARMAS.find((a) => a.id === id);
    if (!def) throw new Error(`Arma desconocida: ${id}`);
    const w: OwnedWeapon = { def, level: 1, rarityBonus: 0, cooldownBonus: 0, extra: 0 };
    this.weapons.push(w);
    return w;
  }

  stats(): Stats {
    const b = this.base;
    const s: Stats = {
      speedMult: 1 + b.speedMult,
      armor: b.armor,
      maxHp: b.maxHp,
      regen: b.regen,
      areaMult: 1 + b.areaMult,
      damageMult: 1 + b.damageMult,
      cooldownMult: 1 + b.cooldownMult,
      pickupMult: 1 + b.pickupMult,
      projectiles: b.projectiles,
      critChance: PLAYER_BASE.critChance + b.critChance,
      xpMult: 1 + b.xpMult,
      shieldEvery: b.shieldEvery,
      killHaste: 0,
      restRegen: 0,
      bell: 0,
      pets: 0,
      foodHeal: 0,
      shotArmor: 0,
      critDamage: 0,
      invulnerability: 0,
      knockMult: 0,
      luck: 1 + LUCK_PER_POINT * this.luck,
      greed: b.greed,
      curse: b.curse,
      thorns: 0,
      disarm: b.disarm,
      durationMult: 1 + b.durationMult,
      conservation: b.conservation,
      projSpeedMult: 1 + b.projSpeedMult,
      maxHpMult: 1,
      revives: 0,
      charm: b.charm,
      fever: 1 + b.fever,
    };
    // Bonuses that grow with the character's level (the document: "+10 % every 10 levels, up to 50 %").
    for (const gr of b.growth) {
      const amount = Math.sign(gr.step) * Math.min(Math.abs(gr.max), Math.abs(gr.step) * Math.floor(this.level / gr.every));
      s[gr.stat] += amount;
    }
    for (const t of this.traits) {
      const g = t.totals;
      s.damageMult += g.damageMult;
      s.areaMult += g.areaMult;
      s.speedMult += g.speedMult;
      s.cooldownMult += g.cooldownMult;
      s.pickupMult += g.pickupMult;
      s.armor += g.armor;
      s.maxHpMult += g.maxHpMult;
      s.regen += g.regen;
      s.xpMult += g.xpMult;
      s.greed += g.greed;
      s.curse += g.curse;
      s.projSpeedMult += g.projSpeedMult;
      s.durationMult += g.durationMult;
      s.luck += g.luck;
      s.projectiles += g.projectiles;
      s.revives += g.revives;
      s.invulnerability += g.invulnerability;
      s.charm += g.charm;
      s.fever += g.fever;
    }
    // Arcanas (Fase 12.9).
    for (const id of this.arcanas) {
      if (id === 'principio') s.projectiles += 1;
      else if (id === 'tajo') {
        s.critChance += 0.2;
        s.critDamage += 1;
      } else if (id === 'despertar') s.revives += 3;
      else if (id === 'linaje') s.damageMult += s.armor * 0.05;
      else if (id === 'cuadro') s.durationMult *= 1 + 0.5 * Math.sin((this.clock * Math.PI * 2) / 10);
      else if (id === 'bugalu') s.areaMult *= 1 + 0.25 * Math.sin((this.clock * Math.PI * 2) / 10);
      else if (id === 'caos') s.projSpeedMult = s.projSpeedMult * (1 + 0.5 * Math.sin((this.clock * Math.PI * 2) / 10)) + 0.01 * this.level;
      else if (id === 'estacion') {
        // Every minute, for 20 s, growth, greed and curse are doubled.
        if (this.clock % 60 < 20) {
          s.xpMult += s.xpMult - 1;
          s.greed *= 2;
          s.curse *= 2;
        }
      } else if (id === 'princesa') {
        if (this.moving) s.cooldownMult -= 0.2;
      }
      else if (id === 'santuario') {
        const empty = Math.max(0, MAX_WEAPONS - this.slotWeapons.length);
        s.damageMult += 0.2 * empty;
        s.cooldownMult -= 0.08 * empty;
      }
    }
    s.cooldownMult = Math.max(MIN_COOLDOWN_MULT, s.cooldownMult);
    s.disarm = Math.min(MAX_DISARM, s.disarm);
    s.conservation = Math.min(MAX_CONSERVATION, s.conservation);
    return s;
  }

  /** Total luck: La Cucha's points plus the passives (1 = 100 %). */
  totalLuck(): number {
    return 1 + LUCK_PER_POINT * this.luck + this.traits.reduce((a, t) => a + t.totals.luck, 0);
  }

  /** Levels summed over the owned traits of a pillar. */
  pillarPoints(pillarId: string): number {
    const pillar = PILARES.find((p) => p.id === pillarId);
    if (!pillar) return 0;
    return this.traits.filter((t) => pillar.traits.includes(t.def.id)).reduce((a, t) => a + t.level, 0);
  }

  /** Final numbers for an owned weapon (or its level-1 numbers if not owned). */
  numbers(id: string, stats: Stats = this.stats()): WeaponNumbers {
    const owned = this.weapon(id);
    const def = owned?.def ?? ARMAS.find((a) => a.id === id);
    if (!def) throw new Error(`Arma desconocida: ${id}`);
    const evolved = this.evolved.has(id);
    const d = docStats(def, owned?.level ?? 1, evolved);
    const shape = def.shape;
    const extra = Math.min(MAX_EXTRA_PROJECTILES, stats.projectiles);
    const n: WeaponNumbers = {
      damage: d.damage * Math.min(MAX_DAMAGE_MULT, stats.damageMult),
      count: d.count,
      cooldown: d.cooldown * stats.cooldownMult,
      bounces: shape.bounce === 'many' ? 99 : shape.bounce === 'pierce' ? Math.max(0, d.pierce - 1) : 0,
      chains: 0,
      duration: (d.duration || shape.duration || 0) * Math.min(MAX_DURATION_MULT, stats.durationMult),
      tick: shape.tick ?? (d.hitDelay || 0.25),
      slow: shape.slow ?? 0,
      area: (shape.reach ?? 0) * d.area * Math.min(MAX_AREA_MULT, stats.areaMult),
      speed: d.speed * Math.min(MAX_SPEED_MULT, stats.projSpeedMult),
      pierce: d.pierce,
      knockback: d.knockback,
      interval: d.interval,
    };
    if (id === 'guau') n.cooldown *= 1 + this.base.guauCooldownMult;
    // La jauría gives every weapon one more of whatever it throws; the bark, which throws nothing,
    // barks 15 % harder per point instead.
    if (def.takesSlot) n.count += extra;
    else if (id === 'guau') n.damage *= 1 + 0.15 * extra;
    if (id === 'volantin') n.count += this.base.startingKites;
    // Superación del límite: +1 % of power and area each time.
    const lim = owned?.limit ?? 0;
    if (lim > 0) {
      n.damage *= 1 + 0.01 * lim;
      n.area *= 1 + 0.01 * lim;
    }
    return n;
  }

  /** Level-up choices: `count` different cards. */
  offers(rng: Rng, count: number, level = 0): Offer[] {
    const pool: { offer: { kind: 'weapon' | 'trait'; id: string; toLevel: number }; weight: number }[] = [];
    for (const w of this.weapons) {
      if (w.level < w.def.maxLevel && !this.banished.has(w.def.id)) {
        pool.push({ offer: { kind: 'weapon', id: w.def.id, toLevel: w.level + 1 }, weight: 1.2 });
      } else if (this.limitBreak && w.def.takesSlot && w.def.maxLevel > 1 && !this.banished.has(w.def.id)) {
        pool.push({ offer: { kind: 'weapon', id: w.def.id, toLevel: w.def.maxLevel + 1 }, weight: 0.5 });
      }
    }
    if (this.slotWeapons.length < MAX_WEAPONS) {
      for (const def of ARMAS) {
        if (def.oculta || this.weapon(def.id) || this.banished.has(def.id)) continue;
        // The two gifts of the document are rare.
        pool.push({ offer: { kind: 'weapon', id: def.id, toLevel: 1 }, weight: def.id === 'bolsaDeFeria' || def.id === 'ofrenda' ? 0.1 : 1 });
      }
    }
    for (const t of this.traits) {
      if (t.level < t.def.maxLevel && !this.banished.has(t.def.id)) {
        pool.push({ offer: { kind: 'trait', id: t.def.id, toLevel: t.level + 1 }, weight: t.def.weight });
      }
    }
    if (this.traits.length < MAX_TRAITS) {
      for (const def of RASGOS) {
        if (this.trait(def.id) || this.banished.has(def.id)) continue;
        pool.push({ offer: { kind: 'trait', id: def.id, toLevel: 1 }, weight: def.weight });
      }
    }

    const out: Offer[] = [];
    // With room left in the bag, the first two cards try to be something already owned (more with luck).
    const owned = (p: (typeof pool)[number]): boolean => p.offer.toLevel > 1;
    const room = this.slotWeapons.length < MAX_WEAPONS || this.traits.length < MAX_TRAITS;
    const total = this.totalLuck();
    let tries = level > 0 && room ? 2 : 0;
    while (out.length < count && pool.length > 0) {
      let i = -1;
      if (tries > 0) {
        tries--;
        const mine = pool.map((p, at) => ({ p, at })).filter((x) => owned(x.p));
        if (mine.length > 0 && rng.chance(ownCardChance(total, level))) i = mine[rng.weighted(mine.map((x) => x.p.weight))]?.at ?? -1;
      }
      if (i < 0) i = rng.weighted(pool.map((p) => p.weight));
      const [picked] = pool.splice(i, 1);
      if (picked) out.push({ ...picked.offer, rarity: this.rollRarity(rng) });
    }
    // Everything maxed: fill with food and lucas.
    while (out.length < count) {
      out.push(out.length % 2 === 0 ? { kind: 'heal', rarity: 'comun' } : { kind: 'lucas', rarity: 'comun' });
    }
    return out;
  }

  /** The document has no card rarities: every card is a plain one. */
  rollRarity(_rng: Rng): Rarity {
    return 'comun';
  }

  /** Does the bag have what a recipe asks besides the weapon? */
  passivesFor(ev: EvolutionDef, extraTrait?: string): boolean {
    if (ev.union) {
      const other = this.weapon(ev.union);
      if (!other) return false;
      if (ev.unionEvolved ? !this.evolved.has(ev.union) : other.level < other.def.maxLevel) return false;
    }
    return [ev.trait, ev.also].every((id) => {
      if (!id) return true;
      const t = this.trait(id);
      if (ev.maxed) return !!t && t.level >= t.def.maxLevel;
      return !!t || extraTrait === id;
    });
  }

  /** An evolution ready to happen: weapon at max level + what its recipe asks. */
  evolutionReady(): EvolutionDef | undefined {
    return EVOLUCIONES.find((ev) => {
      const w = this.weapon(ev.weapon);
      return w && w.level >= w.def.maxLevel && this.passivesFor(ev) && !this.evolved.has(ev.weapon);
    });
  }

  /** Would taking this card make an evolution ready? (for the "¡Evoluciona!" stamp) */
  completesEvolution(offer: Offer): boolean {
    if (offer.kind !== 'weapon' && offer.kind !== 'trait') return false;
    return EVOLUCIONES.some((ev) => {
      if (this.evolved.has(ev.weapon)) return false;
      const w = this.weapon(ev.weapon);
      const maxAfter = offer.kind === 'weapon' && offer.id === ev.weapon ? offer.toLevel : (w?.level ?? 0);
      const max = w?.def.maxLevel ?? ARMAS.find((a) => a.id === ev.weapon)?.maxLevel ?? 8;
      const readyBefore = (w?.level ?? 0) >= max && this.passivesFor(ev);
      return !readyBefore && maxAfter >= max && this.passivesFor(ev, offer.kind === 'trait' ? offer.id : undefined);
    });
  }

  /** One level-up card for every carried weapon or trait that can still grow (what a box gives). */
  upgradable(): Offer[] {
    return [
      ...this.weapons.filter((w) => w.level < w.def.maxLevel).map((w): Offer => ({ kind: 'weapon', id: w.def.id, rarity: 'comun', toLevel: w.level + 1 })),
      ...this.traits.filter((t) => t.level < t.def.maxLevel).map((t): Offer => ({ kind: 'trait', id: t.def.id, rarity: 'comun', toLevel: t.level + 1 })),
    ];
  }

  /** Applies a weapon/trait/evolution card. Heal and lucas are handled by the run. */
  apply(offer: Offer): void {
    if (offer.kind === 'arcana') {
      if (this.arcanas.includes(offer.id)) return;
      this.arcanas.push(offer.id);
      // "El principio": three more levels for the weapon the trip started with.
      const first = this.slotWeapons[0];
      if (offer.id === 'principio' && first) first.level = Math.min(first.def.maxLevel, first.level + 3);
      return;
    }
    if (offer.kind === 'evolution') {
      this.evolved.add(offer.id);
      // A union: the two weapons fuse into one, which frees a slot.
      const ev = EVOLUCIONES.find((e) => e.id === offer.evolution);
      if (ev?.result) {
        for (const id of [ev.weapon, ...(ev.union ? [ev.union] : [])]) {
          const at = this.weapons.findIndex((w) => w.def.id === id);
          if (at >= 0) this.weapons.splice(at, 1);
        }
        if (!this.weapon(ev.result)) this.addWeapon(ev.result);
      }
      return;
    }
    if (offer.kind === 'weapon') {
      const w = this.weapon(offer.id) ?? (offer.toLevel === 1 ? this.addWeapon(offer.id) : undefined);
      if (!w) return;
      if (offer.toLevel > 1) {
        if (w.level >= w.def.maxLevel) {
          if (this.limitBreak) w.limit = (w.limit ?? 0) + 1;
        } else w.level++;
      }
    } else if (offer.kind === 'trait') {
      let t = this.trait(offer.id);
      if (!t) {
        const def = RASGOS.find((r) => r.id === offer.id);
        if (!def) return;
        t = { def, level: 0, totals: emptyEffect() };
        this.traits.push(t);
      }
      if (t.level >= t.def.maxLevel) return;
      t.level++;
      const gain = traitEffect(t.def, t.level);
      for (const key of Object.keys(gain) as (keyof TraitEffect)[]) t.totals[key] += gain[key] ?? 0;
    }
  }
}

export function levelUp(def: WeaponDef, level: number): WeaponLevelUp {
  return def.levels[level - 2] ?? {};
}
