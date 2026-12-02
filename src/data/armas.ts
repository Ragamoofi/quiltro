/**
 * Weapons ("juegos típicos"). Each of ours takes the place of a weapon of the mechanics document
 * (field `doc`) with that weapon's numbers and its table of levels 1–8, exactly as written.
 * See docs/PLAN-FASE12.md for the equivalences; systems read only this.
 */

/** The numbers of the document: area and speed are multipliers (1 = 100 %), times are seconds. */
export interface DocStats {
  readonly damage: number;
  readonly cooldown: number;
  /** Projectiles (Pr). */
  readonly count?: number;
  readonly area?: number;
  readonly speed?: number;
  readonly duration?: number;
  /** Enemies it goes through; Infinity = unlimited (AdE). */
  readonly pierce?: number;
  readonly knockback?: number;
  /** Seconds between projectiles. */
  readonly interval?: number;
  /** Seconds before the same enemy can be hit again. */
  readonly hitDelay?: number;
  /** Most projectiles alive at once. */
  readonly limit?: number;
  /** [chance, multiplier] of a critical hit. */
  readonly crit?: readonly [number, number];
}

/** What one level adds (everything is added to the base). */
export interface WeaponLevelUp {
  readonly damage?: number;
  readonly count?: number;
  readonly area?: number;
  readonly speed?: number;
  readonly duration?: number;
  readonly cooldown?: number;
  readonly pierce?: number;
  readonly interval?: number;
  /** Pentagrama: chance of keeping the food on the floor. */
  readonly chance?: number;
}

/** How our drawing of the weapon turns the document's percentages into pixels. Not part of the balance. */
export interface WeaponShape {
  /** Radius or reach in px at 100 % area. */
  readonly reach?: number;
  /** Seconds between damage ticks, or a duration our effect needs, when the document gives none. */
  readonly tick?: number;
  readonly duration?: number;
  /** 0..1 slow applied to enemies. */
  readonly slow?: number;
  /** 'pierce': bounces = pierce − 1. 'many': bounces while it lives. */
  readonly bounce?: 'pierce' | 'many';
}

export interface WeaponDef {
  readonly id: string;
  /** i18n keys under `armas.<id>` */
  readonly i18n: string;
  /** Name of the document's weapon whose numbers it uses. */
  readonly doc: string;
  readonly maxLevel: number;
  /** ¡GUAU! is always equipped and takes no slot. */
  readonly takesSlot: boolean;
  readonly base: DocStats;
  /** Increments for level 2, 3, … (index 0 = level 2). */
  readonly levels: readonly WeaponLevelUp[];
  readonly shape: WeaponShape;
  /** Numbers of the evolved weapon (the document's evolutions table), replacing the levelled ones. */
  readonly evolved?: DocStats;
  /** Passive that evolves it ('' = none needed); see evoluciones.ts. */
  readonly evolvesWith: string;
  /** Only comes out of a union (two weapons fused into this one): never offered as a card. */
  readonly oculta?: boolean;
}

export const MAX_WEAPONS = 6;

/** Volantín orbit numbers (GDD "Dar hilo y el ¡GUAU!"). */
export const VOLANTIN_ORBIT = {
  shortRadius: 70,
  shortTurnsPerSecond: 2.4,
  /** Extra damage while the line is short. */
  shortDamageBonus: 0.25,
  longRadius: 180,
  longTurnsPerSecond: 1.1,
  /** Seconds to open the orbit when holding. */
  openTime: 0.35,
  /** Camera zooms out this much while holding. */
  cameraZoomOut: 0.15,
  /** Player speed multiplier while holding. */
  holdSpeedMult: 0.85,
} as const;

export const GUAU = {
  /** Seconds holding to fill the charge ring. */
  chargeTime: 1.5,
  radius: 220,
  damage: 30,
  cooldown: 6,
} as const;

export const ARMAS: readonly WeaponDef[] = [
  {
    id: 'volantin',
    i18n: 'armas.volantin',
    doc: 'Biblia real',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 3, count: 1, area: 1, speed: 1, duration: 3, pierce: Infinity, knockback: 1, interval: 0, hitDelay: 1.7, limit: 50},
    levels: [{count: 1}, {area: 0.25, speed: 0.3}, {duration: 0.5, damage: 10}, {count: 1}, {area: 0.25, speed: 0.3}, {duration: 0.5, damage: 10}, {count: 1}],
    shape: {reach: 1},
    evolved: {damage: 30, cooldown: 3, count: 4, area: 1.75, speed: 1.5, duration: 3, pierce: Infinity, knockback: 4},
    evolvesWith: 'sobremesa',
  },
  {
    id: 'trompo',
    i18n: 'armas.trompo',
    doc: 'Gatos amargos',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 5, count: 1, area: 1, speed: 0.4, duration: 5, pierce: Infinity, knockback: 0.1, interval: 0.3, hitDelay: 1, limit: 30, crit: [0.1,2]},
    levels: [{speed: 0.2}, {duration: 1.5}, {speed: 0.2}, {count: 1}, {duration: 1.5}, {speed: 0.2}, {count: 1}],
    shape: {bounce: 'many'},
    evolved: {damage: 30, cooldown: 8, count: 2, area: 1, speed: 1, duration: 7, pierce: Infinity, knockback: 0.1},
    evolvesWith: 'vuelto',
  },
  {
    id: 'cables',
    i18n: 'armas.cables',
    doc: 'Anillo de relámpagos',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 15, cooldown: 4.5, count: 2, area: 1, pierce: Infinity, knockback: 1, interval: 0.05, limit: 50},
    levels: [{count: 1}, {area: 1, damage: 10}, {count: 1}, {area: 1, damage: 20}, {count: 1}, {area: 1, damage: 20}, {count: 1}],
    shape: {},
    evolved: {damage: 65, cooldown: 4.5, count: 6, area: 4, pierce: Infinity, knockback: 1},
    evolvesWith: 'laJauria',
  },
  {
    id: 'chaya',
    i18n: 'armas.chaya',
    doc: 'Piñón sombrío',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 6, count: 1, area: 1, speed: 1, duration: 1, pierce: Infinity, knockback: 1, interval: 0.3, hitDelay: 2, limit: 100},
    levels: [{count: 1}, {damage: 5}, {duration: 0.25}, {damage: 5}, {duration: 0.25}, {damage: 5}, {duration: 0.25}],
    shape: {tick: 0.25, slow: 0.4},
    evolved: {damage: 35, cooldown: 6, count: 1, area: 1.4, speed: 3.5, duration: 2, pierce: Infinity, knockback: 1},
    evolvesWith: 'pataDePerro',
  },
  {
    id: 'fuegos',
    i18n: 'armas.fuegos',
    doc: 'Varita de fuego',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 20, cooldown: 3, count: 3, area: 1, speed: 0.75, pierce: 1, knockback: 1, interval: 0.02, limit: 30},
    levels: [{damage: 10}, {damage: 10, speed: 0.2}, {damage: 10}, {damage: 10, speed: 0.2}, {damage: 10}, {damage: 10, speed: 0.2}, {damage: 10}],
    shape: {reach: 40},
    evolved: {damage: 100, cooldown: 3, count: 2, area: 1, speed: 1, duration: 0.1, pierce: Infinity, knockback: 1},
    evolvesWith: 'choro',
  },
  {
    id: 'rayuela',
    i18n: 'armas.rayuela',
    doc: 'Hacha',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 20, cooldown: 4, count: 1, area: 1, speed: 1, pierce: 3, knockback: 1, interval: 0.2, limit: 70, crit: [0.3,2]},
    levels: [{count: 1}, {damage: 20}, {pierce: 2}, {count: 1}, {damage: 20}, {pierce: 2}, {damage: 20}],
    shape: {},
    evolved: {damage: 60, cooldown: 4, count: 9, area: 1.2, speed: 0.8, pierce: 1000, knockback: 1},
    evolvesWith: 'cachai',
  },
  {
    id: 'bolitas',
    i18n: 'armas.bolitas',
    doc: 'Trazarrunas',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 3, count: 1, area: 1, speed: 1, duration: 2.25, pierce: Infinity, knockback: 1, interval: 0.2, hitDelay: 0.5, limit: 25},
    levels: [{damage: 5, speed: 0.2}, {duration: 0.25, damage: 5}, {count: 1}, {damage: 5, speed: 0.2}, {duration: 0.25, damage: 5}, {count: 1}, {duration: 0.5}],
    shape: {bounce: 'many'},
    evolved: {damage: 30, cooldown: 1, count: 1, area: 1, speed: 2.8, duration: 3, pierce: Infinity, knockback: 1},
    evolvesWith: 'chalequito',
  },
  {
    id: 'emboque',
    i18n: 'armas.emboque',
    doc: 'Cruz',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 2, count: 1, area: 1, speed: 1, pierce: Infinity, knockback: 1, interval: 0.1, limit: 100},
    levels: [{damage: 10}, {area: 0.1, speed: 0.25}, {count: 1}, {damage: 10}, {area: 0.1, speed: 0.25}, {count: 1}, {damage: 10}],
    shape: {reach: 150},
    evolved: {damage: 77, cooldown: 3.3, count: 1, area: 1.2, speed: 2, pierce: Infinity, knockback: 6, crit: [0.1,2.5]},
    evolvesWith: 'cachana',
  },
  {
    id: 'elastico',
    i18n: 'armas.elastico',
    doc: 'Varita mágica',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 1.2, count: 1, area: 1, speed: 1, pierce: 1, knockback: 1, interval: 0.1, limit: 60},
    levels: [{count: 1}, {cooldown: -0.2}, {count: 1}, {damage: 10}, {count: 1}, {pierce: 1}, {damage: 10}],
    shape: {reach: 80, duration: 0.6, tick: 0.6},
    evolved: {damage: 30, cooldown: 0.5, count: 4, area: 1, speed: 2, pierce: 2, knockback: 1},
    evolvesWith: 'alTiro',
  },
  {
    id: 'ronda',
    i18n: 'armas.ronda',
    doc: 'Pentagrama',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 100000, cooldown: 90, count: 1, area: 1, duration: 1, pierce: Infinity, knockback: -2, limit: 10},
    levels: [{cooldown: -10}, {chance: 0.25}, {cooldown: -10}, {chance: 0.2}, {cooldown: -5}, {chance: 0.2}, {cooldown: -5}],
    shape: {reach: 480},
    evolved: {damage: 100000, cooldown: 60, count: 1, area: 1, speed: 1, duration: 1, pierce: Infinity, knockback: 1},
    evolvesWith: 'hambreDeLunes',
  },
  {
    id: 'choripan',
    i18n: 'armas.choripan',
    doc: 'Cuchillo',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 6.5, cooldown: 1, count: 1, area: 1, speed: 1, pierce: 1, knockback: 0.5, interval: 0.1, limit: 70, crit: [0.3,3]},
    levels: [{count: 1}, {count: 1, damage: 5}, {count: 1, interval: -0.02}, {pierce: 1}, {count: 1, interval: -0.02}, {count: 1, damage: 5}, {pierce: 1, interval: -0.02}],
    shape: {bounce: 'pierce'},
    evolved: {damage: 16.5, cooldown: 0.35, count: 6, area: 1, speed: 1.5, pierce: 3, knockback: 0.5, crit: [0.3,3]},
    evolvesWith: 'colaAlegre',
  },
  {
    id: 'pandero',
    i18n: 'armas.pandero',
    doc: 'Látigo',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 1.35, count: 1, area: 1, pierce: Infinity, knockback: 1, interval: 0.1, limit: 30, crit: [0.2,2]},
    levels: [{count: 1}, {damage: 5}, {area: 0.1, damage: 5}, {damage: 5}, {area: 0.1, damage: 5}, {damage: 5}, {damage: 5}],
    shape: {reach: 95},
    evolved: {damage: 40, cooldown: 1.35, count: 2, area: 1.3, pierce: Infinity, knockback: 1, crit: [0.1,2]},
    evolvesWith: 'laOnce',
  },
  {
    id: 'cacerola',
    i18n: 'armas.cacerola',
    doc: 'Ajo',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 1.3, count: 1, area: 1, pierce: Infinity, knockback: 0, limit: 50},
    levels: [{area: 0.4, damage: 2}, {cooldown: -0.1, damage: 1}, {area: 0.2, damage: 1}, {cooldown: -0.1, damage: 2}, {area: 0.2, damage: 1}, {cooldown: -0.1, damage: 1}, {area: 0.2, damage: 2}],
    shape: {reach: 55},
    evolved: {damage: 20, cooldown: 1, count: 1, area: 3, duration: 1.3, pierce: Infinity, knockback: 0},
    evolvesWith: 'mate',
  },
  {
    id: 'boleadora',
    i18n: 'armas.boleadora',
    doc: 'Brazalete',
    maxLevel: 6,
    takesSlot: true,
    base: {damage: 10, cooldown: 1.4, count: 3, area: 0.9, speed: 1, duration: 0.4, pierce: 1, knockback: 1, interval: 0.04, limit: 80},
    levels: [{damage: 10}, {pierce: 1}, {count: 1, area: 0.1}, {pierce: 1}, {damage: 10}],
    shape: {reach: 105, duration: 2, tick: 0.3, slow: 0.35},
    evolved: {damage: 30, cooldown: 1.4, count: 4, area: 1, speed: 1, duration: 0.4, pierce: 3, knockback: 1},
    evolvesWith: '',
  },
  {
    id: 'sopaipillaCaliente',
    i18n: 'armas.sopaipillaCaliente',
    doc: 'Agua bendita',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 4.5, count: 1, area: 1, duration: 2, pierce: Infinity, interval: 0.3, hitDelay: 0.5, limit: 20},
    levels: [{count: 1, area: 0.2}, {duration: 0.5, damage: 10}, {count: 1, area: 0.2}, {duration: 0.25, damage: 10}, {count: 1, area: 0.2}, {duration: 0.25, damage: 5}, {area: 0.2, damage: 5}],
    shape: {reach: 26},
    evolved: {damage: 40, cooldown: 4, count: 4, area: 2, speed: 1, duration: 4, pierce: Infinity},
    evolvesWith: 'olfato',
  },
  // ¡Guau! becomes the document's Lanceta de reloj (freezes) when level 1 of Chile is rebuilt (12.4).
  {
    id: 'fiera',
    i18n: 'armas.fiera',
    doc: 'Fiera del infierno',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 1.4, count: 1, area: 1, speed: 1, duration: 0, pierce: 1, knockback: 0.1, interval: 0.2, hitDelay: 0.2, limit: 100},
    levels: [{count: 1}, {pierce: 2}, {count: 1}, {damage: 5}, {pierce: 2}, {damage: 5, speed: 0.5}, {pierce: 2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'gorrion',
    i18n: 'armas.gorrion',
    doc: 'Ocho el Gorrión',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 1.4, count: 1, area: 1, speed: 1, duration: 0, pierce: 1, knockback: 0.1, interval: 0.2, hitDelay: 0.2, limit: 100},
    levels: [{count: 1}, {pierce: 2}, {count: 1}, {damage: 5}, {pierce: 2}, {damage: 5, speed: 0.5}, {pierce: 2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'palomaBlanca',
    i18n: 'armas.palomaBlanca',
    doc: 'Paloma blanca',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 1, count: 4, area: 1, speed: 0.8, duration: 4, pierce: Infinity, knockback: 2, interval: 0.025, hitDelay: 0.06, limit: 60},
    levels: [{count: 1, area: 0.4}, {count: 1, damage: 10}, {count: 1, cooldown: -0.25}, {count: 1, area: 0.4}, {count: 1, damage: 10}, {count: 1, cooldown: -0.25}, {count: 1, area: 0.4}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'alasDeJote',
    i18n: 'armas.alasDeJote',
    doc: 'Alas de ébano',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 1, count: 4, area: 1, speed: 0.8, duration: 4, pierce: Infinity, knockback: 2, interval: 0.025, hitDelay: 0.06, limit: 60},
    levels: [{count: 1, area: 0.4}, {count: 1, damage: 10}, {count: 1, cooldown: -0.25}, {count: 1, area: 0.4}, {count: 1, damage: 10}, {count: 1, cooldown: -0.25}, {count: 1, area: 0.4}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'animita',
    i18n: 'armas.animita',
    doc: 'Canción de maná',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 2, count: 1, area: 1, speed: 1, duration: 0.5, pierce: Infinity, knockback: 1, interval: 0.05, hitDelay: 1, limit: 30},
    levels: [{area: 1}, {duration: 0.5, cooldown: 0.75}, {area: 0.25, damage: 10}, {duration: 0.5, cooldown: 0.75}, {area: 0.25, damage: 10}, {duration: 0.5, cooldown: 0.75}, {area: 0.25, damage: 10}],
    shape: {reach: 22},
    evolved: {damage: 40, cooldown: 4.5, count: 1, area: 6, speed: 1, duration: 2, pierce: Infinity, knockback: 1},
    evolvesWith: 'malDeOjo',
  },
  {
    id: 'caracu',
    i18n: 'armas.caracu',
    doc: 'Hueso',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 3, count: 1, area: 1.2, speed: 0.75, duration: 2, pierce: Infinity, knockback: 1, interval: 0, hitDelay: 0, limit: 50},
    levels: [{area: 0.2, duration: 0.2}, {count: 1, damage: 20}, {area: 0.2, speed: 0.5}, {count: 1, damage: 20}, {duration: 0.2}, {damage: 20}, {duration: 0.2, speed: 0.5}],
    shape: {reach: 0},
    evolved: {damage: 65, cooldown: 3, count: 3, area: 1.6, speed: 1.75, duration: 2.6, pierce: Infinity, knockback: 1},
    evolvesWith: '',
  },
  {
    id: 'cuete',
    i18n: 'armas.cuete',
    doc: 'Bomba de cereza',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 3, count: 1, area: 1, speed: 1, duration: 2, pierce: Infinity, knockback: 1, interval: 0, hitDelay: 0.3, limit: 50},
    levels: [{area: 0.25, speed: 0.3}, {area: 0.1}, {count: 1}, {area: 0.25, damage: 5}, {area: 0.1}, {area: 0.25, speed: 0.3}, {area: 0.25, damage: 5}],
    shape: {reach: 50},
    evolved: {damage: 20, cooldown: 3, count: 2, area: 2, speed: 1.6, duration: 2.6, pierce: Infinity, knockback: 1},
    evolvesWith: '',
  },
  {
    id: 'carretilla',
    i18n: 'armas.carretilla',
    doc: 'Carrito',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 5.5, count: 2, area: 0.6, speed: 1, duration: 0, pierce: Infinity, knockback: 1, interval: 0, hitDelay: 0, limit: 50},
    levels: [{area: 0.2}, {cooldown: 0.3, damage: 30}, {speed: 0.5}, {cooldown: 0.3, damage: 30}, {area: 0.2}, {cooldown: 0.3, damage: 30}, {speed: 0.5}],
    shape: {reach: 0},
    evolved: {damage: 150, cooldown: 12.8, count: 3, area: 1, speed: 10, duration: 0, pierce: Infinity, knockback: 1},
    evolvesWith: '',
  },
  {
    id: 'polvoDeEstrellas',
    i18n: 'armas.polvoDeEstrellas',
    doc: 'Polvo celestial',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 6, count: 1, area: 1, speed: 0.7, duration: 0.5, pierce: Infinity, knockback: 0.1, interval: 0.1, hitDelay: 0.3, limit: 100},
    levels: [{duration: 1}, {speed: 0.3}, {damage: 5}, {speed: 0.3}, {count: 1}, {speed: 0.3}, {duration: 0.2}],
    shape: {reach: 0},
    evolved: {damage: 10, cooldown: 6, count: 2, area: 1, speed: 1.4, duration: 1.5, pierce: Infinity, knockback: 0.1},
    evolvesWith: '',
  },
  {
    id: 'cachureos',
    i18n: 'armas.cachureos',
    doc: 'Los cachivaches',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 4.5, count: 3, area: 1, speed: 1, duration: 2, pierce: Infinity, knockback: 0.1, interval: 0.3, hitDelay: 0.5, limit: 50},
    levels: [{count: 1, duration: 0.25}, {damage: 10}, {count: 1, duration: 0.25}, {damage: 10, speed: 0.5}, {count: 1, duration: 0.25}, {damage: 10}, {count: 1, duration: 0.25}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'escapulario',
    i18n: 'armas.escapulario',
    doc: 'Laurel',
    maxLevel: 7,
    takesSlot: true,
    base: {damage: 0, cooldown: 10, count: 1, area: 1, speed: 1, duration: 0, pierce: Infinity, knockback: 0, interval: 0, hitDelay: 0, limit: 5},
    levels: [{cooldown: -0.5}, {cooldown: -0.5}, {count: 1}, {cooldown: -0.5}, {cooldown: -0.5}, {count: 1}],
    shape: {reach: 0},
    evolved: {damage: 0, cooldown: 8, count: 1, area: 2, speed: 1, duration: 0, pierce: Infinity, knockback: 20},
    evolvesWith: 'chasquilla',
  },
  {
    id: 'puelche',
    i18n: 'armas.puelche',
    doc: 'Viento sagrado',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 2, cooldown: 2, count: 4, area: 1.4, speed: 1, duration: 0.4, pierce: Infinity, knockback: 0.1, interval: 0.05, hitDelay: 0, limit: 120, crit: [0.05, 2]},
    levels: [{damage: 1}, {count: 1, area: 0.2}, {damage: 1}, {count: 1, area: 0.2}, {damage: 1}, {count: 1, area: 0.2}, {damage: 1}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'sableDelRoto',
    i18n: 'armas.sableDelRoto',
    doc: 'Espada de la victoria',
    maxLevel: 12,
    takesSlot: true,
    base: {damage: 5, cooldown: 1.85, count: 2, area: 1.4, speed: 1, duration: 3, pierce: Infinity, knockback: 1, interval: 0.1, hitDelay: 0, limit: 100, crit: [0.1, 2]},
    levels: [{count: 1}, {area: 0.2, damage: 5}, {count: 1}, {area: 0.2, damage: 10}, {count: 1}, {area: 0.2, damage: 10}, {damage: 1}, {damage: 10}, {cooldown: -0.25}, {cooldown: -0.25}, {cooldown: -0.25}],
    shape: {reach: 60},
    evolvesWith: '',
  },
  {
    id: 'queltehues',
    i18n: 'armas.queltehues',
    doc: 'Bandada de murciélagos',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 20, cooldown: 8, count: 10, area: 1, speed: 0.4, duration: 0, pierce: 1, knockback: 1, interval: 0, hitDelay: 0, limit: 200},
    levels: [{pierce: 1, speed: 0.3}, {count: 1, cooldown: -0.5}, {count: 1, damage: 10}, {pierce: 2, speed: 0.3}, {count: 1, cooldown: -0.5}, {count: 1, pierce: 3}, {count: 1, damage: 10}],
    shape: {reach: 0},
    evolved: {damage: 40, cooldown: 7, count: 16, area: 1, speed: 1, duration: 0, pierce: 10, knockback: 1},
    evolvesWith: 'laOnce',
  },
  {
    id: 'perdigones',
    i18n: 'armas.perdigones',
    doc: 'Lluvia de munición',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 2, count: 3, area: 1, speed: 1, duration: 0, pierce: 1, knockback: 1, interval: 0.1, hitDelay: 0, limit: 200, crit: [0.05, 2]},
    levels: [{area: 0.1, pierce: 3}, {count: 1, damage: 1}, {count: 1, damage: 1}, {area: 0.1, pierce: 3}, {count: 1, damage: 1}, {damage: 3}, {count: 2}],
    shape: {reach: 0},
    evolved: {damage: 6.5, cooldown: 6, count: 1, area: 1, speed: 1, duration: 3, pierce: Infinity, knockback: 1},
    evolvesWith: 'colaAlegre',
  },
  {
    id: 'luzMala',
    i18n: 'armas.luzMala',
    doc: 'Rayo espectral',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 4, count: 1, area: 1, speed: 1, duration: 0.1, pierce: Infinity, knockback: 1, interval: 0.1, hitDelay: 0.12, limit: 100, crit: [0.05, 2]},
    levels: [{count: 1}, {count: 1, area: 0.1}, {cooldown: -0.1, damage: 5}, {count: 1}, {count: 1, area: 0.1}, {count: 1}, {cooldown: -0.1, damage: 5}],
    shape: {reach: 22},
    evolved: {damage: 10, cooldown: 4, count: 3, area: 1, speed: 2, duration: 0.1, pierce: Infinity, knockback: 1},
    evolvesWith: 'siesta',
  },
  {
    id: 'cuecaHelada',
    i18n: 'armas.cuecaHelada',
    doc: 'Fandango de cristal',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 1.4, count: 1, area: 0.7, speed: 1, duration: 0, pierce: Infinity, knockback: 1, interval: 0.03, hitDelay: 0, limit: 100},
    levels: [{area: 0.1, damage: 2.5}, {count: 1}, {area: 0.1, damage: 2.5}, {count: 1}, {area: 0.1, damage: 2.5}, {count: 1}, {count: 1, damage: 2.5}],
    shape: {reach: 70},
    evolved: {damage: 20, cooldown: 1.4, count: 6, area: 1.1, speed: 1, duration: 0, pierce: Infinity, knockback: 1},
    evolvesWith: 'pataDePerro',
  },
  {
    id: 'pachamama',
    i18n: 'armas.pachamama',
    doc: 'Mirada de Gea',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 2, count: 1, area: 0.5, speed: 1, duration: 0.2, pierce: Infinity, knockback: 1, interval: 0.2, hitDelay: 0.3, limit: 100},
    levels: [{count: 1}, {damage: 5}, {duration: 0.2}, {area: 0.15}, {count: 1}, {duration: 0.2}, {area: 0.15}],
    shape: {reach: 130},
    evolved: {damage: 40, cooldown: 3, count: 1, area: 1, speed: 1, duration: 0.8, pierce: Infinity, knockback: 1},
    evolvesWith: 'gorroDeLana',
  },
  {
    id: 'neon',
    i18n: 'armas.neon',
    doc: 'Fáser',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 5, cooldown: 5, count: 1, area: 1, speed: 1, duration: 0, pierce: Infinity, knockback: 1, interval: 0.1, hitDelay: 0, limit: 200},
    levels: [{count: 1}, {area: 0.5, damage: 3}, {count: 1}, {area: 0.5, damage: 3}, {count: 1}, {area: 0.5, damage: 4}, {count: 1}],
    shape: {reach: 0},
    evolved: {damage: 25, cooldown: 5, count: 6, area: 2.5, speed: 1, duration: 0, pierce: Infinity, knockback: 1},
    evolvesWith: 'alTiro',
  },
  {
    id: 'piedraDeLaMachi',
    i18n: 'armas.piedraDeLaMachi',
    doc: 'Piedra mágica',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 3.5, count: 1, area: 1, speed: 1.2, duration: 0, pierce: Infinity, knockback: 1, interval: 0.2, hitDelay: 0, limit: 50},
    levels: [{count: 1}, {area: 0.1}, {cooldown: -0.2, speed: 0.2}, {count: 1}, {area: 0.1}, {cooldown: -0.2, speed: 0.2}, {area: 0.2}],
    shape: {reach: 0},
    evolved: {damage: 10, cooldown: 3, count: 4, area: 1.5, speed: 1.8, duration: 0, pierce: Infinity, knockback: 1},
    evolvesWith: 'cascabel',
  },
  {
    id: 'lanzaDeToqui',
    i18n: 'armas.lanzaDeToqui',
    doc: 'Jabalina sagrada',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 20, cooldown: 6.5, count: 1, area: 1, speed: 1, duration: 1, pierce: Infinity, knockback: 1, interval: 0.125, hitDelay: 0, limit: 200, crit: [0.05, 2]},
    levels: [{area: 0.5}, {count: 1, cooldown: -0.5}, {damage: 10}, {area: 0.5, cooldown: -0.5}, {count: 1}, {cooldown: -0.5, damage: 10}, {damage: 30}],
    shape: {reach: 0},
    evolved: {damage: 70, cooldown: 5, count: 3, area: 1.5, speed: 1, duration: 1, pierce: Infinity, knockback: 1},
    evolvesWith: 'cachana',
  },
  {
    id: 'conjuro',
    i18n: 'armas.conjuro',
    doc: 'Runa del caos',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 3, count: 1, area: 1, speed: 1, duration: 0, pierce: 1, knockback: 1, interval: 0.25, hitDelay: 0.03, limit: 50},
    levels: [{count: 1}, {pierce: 1}, {count: 1}, {damage: 10}, {count: 1}, {pierce: 1}, {damage: 10}],
    shape: {reach: 0},
    evolved: {damage: 25, cooldown: 3, count: 1, area: 1, speed: 1, duration: 0.3, pierce: 3, knockback: 1},
    evolvesWith: 'sobremesa',
  },
  {
    id: 'fogon',
    i18n: 'armas.fogon',
    doc: 'Llamas del hechizo fallido',
    maxLevel: 8,
    takesSlot: true,
    base: {damage: 10, cooldown: 4, count: 12, area: 1, speed: 1, duration: 0.4, pierce: Infinity, knockback: 1, interval: 0.04, hitDelay: 0, limit: 100},
    levels: [{speed: 0.25}, {damage: 10}, {area: 0.5, cooldown: -0.5}, {speed: 0.25}, {damage: 10}, {area: 0.5, cooldown: -0.5}, {cooldown: -0.5}],
    shape: {reach: 0},
    evolved: {damage: 50, cooldown: 2, count: 12, area: 2, speed: 1.5, duration: 0.4, pierce: Infinity, knockback: 1},
    evolvesWith: 'poncho',
  },
  {
    id: 'palomaVandala',
    i18n: 'armas.palomaVandala',
    doc: 'Paloma vándala',
    maxLevel: 8,
    takesSlot: true,
    oculta: true,
    base: {damage: 28, cooldown: 1, count: 20, area: 2.2, speed: 1, duration: 4, pierce: Infinity, knockback: 2, interval: 0.025, hitDelay: 0.06, limit: 100},
    levels: [{area: 0.2}, {cooldown: -0.25}, {area: 0.2}, {cooldown: -0.25}, {area: 0.2}, {cooldown: -0.25}, {area: 0.2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'rayosDeLaFiera',
    i18n: 'armas.rayosDeLaFiera',
    doc: 'Rayos de la fiera',
    maxLevel: 1,
    takesSlot: true,
    oculta: true,
    base: {damage: 15, cooldown: 1.4, count: 4, area: 1, speed: 1, pierce: 7, knockback: 0.05, interval: 0.1, limit: 200},
    levels: [],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'luminaria',
    i18n: 'armas.luminaria',
    doc: 'Gran jubileo',
    maxLevel: 9,
    takesSlot: true,
    base: {damage: 10, cooldown: 3, count: 1, area: 1, speed: 1, duration: 0.1, pierce: Infinity, knockback: 1, interval: 0.2, hitDelay: 0.5, limit: 100, crit: [0.05, 2]},
    levels: [{count: 1}, {cooldown: -0.5, damage: 10}, {count: 1}, {area: 0.25, damage: 10}, {count: 1}, {area: 0.25, cooldown: -0.5}, {count: 1}, {damage: 20}],
    shape: {reach: 26},
    evolvesWith: '',
  },
  {
    id: 'torbellino',
    i18n: 'armas.torbellino',
    doc: 'Torbellino de látigos',
    maxLevel: 1,
    takesSlot: true,
    oculta: true,
    base: {damage: 20, cooldown: 2, count: 8, area: 2, speed: 1, duration: 0.4, pierce: Infinity, knockback: 0.2, interval: 0.05, limit: 100, crit: [0.05, 2]},
    levels: [],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'bolsaDeFeria',
    i18n: 'armas.bolsaDeFeria',
    doc: 'Caja de dulces',
    maxLevel: 1,
    takesSlot: true,
    base: {damage: 0, cooldown: 99},
    levels: [],
    shape: {},
    evolvesWith: '',
  },
  {
    id: 'ofrenda',
    i18n: 'armas.ofrenda',
    doc: 'Arma divina',
    maxLevel: 1,
    takesSlot: true,
    base: {damage: 0, cooldown: 99},
    levels: [],
    shape: {},
    evolvesWith: '',
  },
  {
    id: 'pescado',
    i18n: 'armas.pescado',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    base: {damage: 10, cooldown: 1.2, count: 1, area: 1, speed: 1, duration: 0.2, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{speed: 0.1}, {damage: 10}, {speed: 0.1}, {count: 1}, {speed: 0.2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'jurelazo',
    i18n: 'armas.jurelazo',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    oculta: true,
    base: {damage: 10, cooldown: 4, count: 1, area: 1, speed: 1, duration: 1.75, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{duration: 0.25}, {damage: 10}, {duration: 0.25}, {speed: 0.1}, {duration: 0.5}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'merluzamoto',
    i18n: 'armas.merluzamoto',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    oculta: true,
    base: {damage: 10, cooldown: 4, count: 1, area: 1, speed: 1, duration: 1.75, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{cooldown: -0.2}, {damage: 10}, {cooldown: -0.2}, {duration: 0.25}, {cooldown: -0.4}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'reinetaDivina',
    i18n: 'armas.reinetaDivina',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    oculta: true,
    base: {damage: 10, cooldown: 4, count: 2, area: 1, speed: 1, duration: 1.75, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{count: 1}, {damage: 10}, {count: 1}, {area: 0.1}, {count: 2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'congrioGigante',
    i18n: 'armas.congrioGigante',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    oculta: true,
    base: {damage: 15, cooldown: 4, count: 1, area: 1, speed: 1, duration: 1.75, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{area: 0.1}, {duration: 0.25}, {area: 0.1}, {damage: 10}, {area: 0.2}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'pescaderiaInsuperable',
    i18n: 'armas.pescaderiaInsuperable',
    doc: 'Pescado en la cara',
    maxLevel: 6,
    takesSlot: true,
    oculta: true,
    base: {damage: 10, cooldown: 4, count: 2, area: 1, speed: 1, duration: 1.75, pierce: Infinity, knockback: 1, interval: 0.1, limit: 50},
    levels: [{damage: 10}, {speed: 0.1}, {damage: 10}, {cooldown: -0.2}, {damage: 20}],
    shape: {reach: 0},
    evolvesWith: '',
  },
  {
    id: 'guau',
    i18n: 'armas.guau',
    doc: 'Lanceta de reloj',
    maxLevel: 5,
    takesSlot: false,
    base: { damage: GUAU.damage, cooldown: GUAU.cooldown, area: 1 },
    levels: Array.from({ length: 4 }, () => ({ damage: 7.5, area: 0.25, cooldown: -0.6 })),
    shape: { reach: GUAU.radius },
    evolvesWith: 'manadaChica',
  },
];
