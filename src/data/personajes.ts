/** Player stats and playable characters (GDD "Estadísticas del Quiltro" y "Personajes"; Fase 10 amplía y reordena). */

export interface PlayerStats {
  readonly maxHp: number;
  /** px/s */
  readonly speed: number;
  /** Pickup radius in px ("olfato"). */
  readonly pickupRadius: number;
  readonly armor: number;
  /** 0..1 */
  readonly critChance: number;
  readonly critMultiplier: number;
  /** Seconds of invulnerability after a hit. */
  readonly invulnerability: number;
  /** Multipliers applied on top of everything else. */
  readonly areaMult: number;
}

export const PLAYER_BASE: PlayerStats = {
  maxHp: 100,
  speed: 210,
  pickupRadius: 60,
  armor: 0,
  critChance: 0.05,
  critMultiplier: 2,
  invulnerability: 0.24,
  areaMult: 1,
};

export type UnlockCondition =
  | { readonly kind: 'inicio' }
  | { readonly kind: 'llegarA'; readonly ciudad: string }
  | { readonly kind: 'total'; readonly stat: 'sopaipillas' | 'palomas' | 'kills'; readonly cantidad: number }
  | { readonly kind: 'vencer'; readonly jefe: string }
  /** Fase 11.14: win the pasaje of this index (1 = Normal, 2 = Hora punta, 3 = Último bus). */
  | { readonly kind: 'pasaje'; readonly ganados: number }
  /** Fase 12.6 (the document's unlocks): a weapon taken to this level in one trip. */
  | { readonly kind: 'arma'; readonly arma: string; readonly nivel: number }
  /** Healed this much in total. */
  | { readonly kind: 'curar'; readonly cantidad: number }
  /** This many lucas in one trip. */
  | { readonly kind: 'lucasPartida'; readonly cantidad: number }
  /** Survived 20 minutes with at least 10 % of Mal de ojo. */
  | { readonly kind: 'maldicion20' }
  /** Finished this level (1 to 5). */
  | { readonly kind: 'nivel'; readonly nivel: number }
  /** Evolved this weapon. */
  | { readonly kind: 'evolucion'; readonly arma: string }
  /** Has opened every other character. */
  | { readonly kind: 'coleccion' }
  /** Secrets: beat the boss of minute 25 of this level (Hora punta open there), of all five, or have this many arcanas. */
  | { readonly kind: 'hora'; readonly nivel: number }
  | { readonly kind: 'horaTodos' }
  | { readonly kind: 'arcanas'; readonly cantidad: number };

/** A bonus that grows with the character's level: `step` every `every` levels, up to `max` (absolute). */
export interface CharacterGrowth {
  readonly stat: 'projectiles' | 'damageMult' | 'xpMult' | 'projSpeedMult' | 'cooldownMult' | 'areaMult' | 'speedMult' | 'curse' | 'durationMult';
  readonly step: number;
  readonly every: number;
  readonly max: number;
}

/** The cries a character can have (sound ids of audio/sfx.ts). */
export type VoiceSound = 'guau' | 'miau' | 'yip' | 'balido' | 'rebuzno' | 'arrullo' | 'siseo' | 'relincho' | 'bufido' | 'rugido' | 'bramido' | 'chillido' | 'graznido' | 'ladridoMarino' | 'tamborileo' | 'silbido' | 'chasquido' | 'zumbido' | 'aullido' | 'risa';

export interface CharacterDef {
  readonly id: string;
  /** i18n key under `personajes.` (the name); the passive's text is `personajesPasiva.<id>`. */
  readonly nameKey: string;
  /** Sprite sheet name. */
  readonly sprite: string;
  /** Fase 11.9: the cry of the ¡GUAU! (a sound id) and its pitch. */
  readonly voice?: { sound: VoiceSound; pitch?: number };
  /** Fase 11.9: flies instead of walking (its shadow stays on the ground). */
  readonly flies?: boolean;
  readonly unlock: UnlockCondition;
  readonly startingWeapon: string;
  /** Changes relative to PLAYER_BASE (multipliers unless stated). */
  readonly mods: {
    readonly speedMult?: number;
    /** Absolute max HP (default 100). */
    readonly maxHp?: number;
    readonly critBonus?: number;
    readonly areaMult?: number;
    /** Added to the damage multiplier (0.2 = +20 %). */
    readonly damageMult?: number;
    /** Added to the cooldown multiplier (−0.12 = 12 % faster). */
    readonly cooldownMult?: number;
    readonly armor?: number;
    /** Added to the pickup radius multiplier (0.6 = ×1.6). */
    readonly pickupMult?: number;
    /** Smaller hitbox (Pudú). */
    readonly hitboxMult?: number;
    readonly startingTraits?: readonly { readonly id: string; readonly level: number }[];
    readonly slides?: boolean;
    readonly ignoresHazards?: boolean;
    // ---- Unique passives (Fase 10.1) ----
    /** Quiltro: the ¡GUAU! comes back this much faster (−0.2 = 20 % less cooldown). */
    readonly guauCooldownMult?: number;
    /** Quiltra: heals `amount` HP every `kills` enemies taken down. */
    readonly healEvery?: { readonly kills: number; readonly amount: number };
    /** Gato: extra second lives per trip. */
    readonly extraRevives?: number;
    /** Zorro and Pudú: chance (0..1) of dodging a hit altogether. */
    readonly dodgeChance?: number;
    /** Pingüino: not slowed by anything and not pushed by the wind. */
    readonly immuneSlow?: boolean;
    readonly immuneWind?: boolean;
    /** Chingue: enemies close to the dog take this much damage per second. */
    readonly aura?: { readonly dps: number; readonly radius: number };
    /** Guanaco: a free shield every this many seconds. */
    readonly shieldEvery?: number;
    // ---- The document's passives (Fase 12.6) ----
    readonly projSpeedMult?: number;
    readonly durationMult?: number;
    readonly regen?: number;
    readonly curse?: number;
    readonly greed?: number;
    readonly xpMult?: number;
    /** Extra projectiles for every weapon. */
    readonly projectiles?: number;
    readonly growth?: readonly CharacterGrowth[];
    /** One more life when the character reaches this level. */
    readonly extraReviveAt?: number;
    /** More uses of Otra mano at the start. */
    readonly extraRerolls?: number;
  };
}

/**
 * Ten characters, ordered from the easiest unlock to the hardest. Every one starts with a
 * different weapon and has a passive of its own; the costs (less HP, slower…) keep them even.
 */
const ANTIGUOS: readonly CharacterDef[] = [
  {
    id: 'quiltro',
    nameKey: 'personajes.quiltro',
    sprite: 'quiltro',
    unlock: { kind: 'inicio' },
    startingWeapon: 'volantin',
    mods: { guauCooldownMult: -0.2 },
  },
  {
    id: 'quiltra',
    nameKey: 'personajes.quiltra',
    sprite: 'quiltra',
    voice: { sound: 'guau', pitch: 1.25 },
    unlock: { kind: 'llegarA', ciudad: 'santiago' },
    startingWeapon: 'ronda',
    mods: { speedMult: 0.92, maxHp: 100, startingTraits: [{ id: 'chalequito', level: 1 }], healEvery: { kills: 40, amount: 5 } },
  },
  {
    id: 'gato',
    nameKey: 'personajes.gato',
    sprite: 'gato',
    voice: { sound: 'miau' },
    unlock: { kind: 'total', stat: 'kills', cantidad: 3000 },
    startingWeapon: 'cables',
    mods: { critBonus: 0.15, maxHp: 70, extraRevives: 1 },
  },
  {
    id: 'zorro',
    nameKey: 'personajes.zorro',
    sprite: 'zorro',
    voice: { sound: 'yip' },
    unlock: { kind: 'llegarA', ciudad: 'temuco' },
    startingWeapon: 'emboque',
    mods: { speedMult: 1.05, maxHp: 108, cooldownMult: -0.12, dodgeChance: 0.1 },
  },
  {
    id: 'pudu',
    nameKey: 'personajes.pudu',
    sprite: 'pudu',
    voice: { sound: 'balido' },
    unlock: { kind: 'llegarA', ciudad: 'chiloe' },
    startingWeapon: 'rayuela',
    mods: { speedMult: 1.2, hitboxMult: 0.75, maxHp: 118, damageMult: 0.3, dodgeChance: 0.15 },
  },
  {
    id: 'pinguino',
    nameKey: 'personajes.pinguino',
    sprite: 'pinguino',
    voice: { sound: 'rebuzno' },
    unlock: { kind: 'vencer', jefe: 'caleuche' },
    startingWeapon: 'chaya',
    mods: { areaMult: 1.25, maxHp: 140, armor: 1, slides: true, immuneSlow: true, immuneWind: true },
  },
  {
    id: 'chingue',
    nameKey: 'personajes.chingue',
    sprite: 'chinguePj',
    voice: { sound: 'bufido' },
    unlock: { kind: 'total', stat: 'sopaipillas', cantidad: 5000 },
    startingWeapon: 'elastico',
    mods: { speedMult: 0.95, maxHp: 115, aura: { dps: 12, radius: 36 } },
  },
  {
    id: 'condor',
    nameKey: 'personajes.condor',
    sprite: 'condor',
    voice: { sound: 'siseo' }, flies: true,
    unlock: { kind: 'vencer', jefe: 'taco' },
    startingWeapon: 'trompo',
    mods: { speedMult: 0.9, maxHp: 75, damageMult: 0.2, pickupMult: 0.6 },
  },
  {
    id: 'guanaco',
    nameKey: 'personajes.guanaco',
    sprite: 'guanacoPj',
    voice: { sound: 'relincho' },
    unlock: { kind: 'llegarA', ciudad: 'puntaArenas' },
    startingWeapon: 'bolitas',
    mods: { speedMult: 0.88, maxHp: 140, armor: 1, shieldEvery: 30 },
  },
  {
    id: 'paloma',
    nameKey: 'personajes.paloma',
    sprite: 'palomaRebelde',
    voice: { sound: 'arrullo' }, flies: true,
    unlock: { kind: 'vencer', jefe: 'caiCai' },
    startingWeapon: 'fuegos',
    mods: { speedMult: 1.1, maxHp: 110, damageMult: 0.15, ignoresHazards: true },
  },
  // ---------------- Fase 11.14: animals of Chile ----------------
  {
    id: 'flamenco',
    nameKey: 'personajes.flamenco',
    sprite: 'flamenco',
    voice: { sound: 'graznido' }, flies: true,
    unlock: { kind: 'llegarA', ciudad: 'antofagasta' },
    startingWeapon: 'chaya',
    mods: { speedMult: 1.05, maxHp: 90, areaMult: 1.2, immuneSlow: true },
  },
  {
    id: 'loboMarino',
    nameKey: 'personajes.loboMarino',
    sprite: 'loboMarinoPj',
    voice: { sound: 'ladridoMarino' },
    unlock: { kind: 'llegarA', ciudad: 'valparaiso' },
    startingWeapon: 'cacerola',
    mods: { speedMult: 0.82, maxHp: 170, armor: 2, slides: true },
  },
  {
    id: 'puma',
    nameKey: 'personajes.puma',
    sprite: 'pumaPj',
    voice: { sound: 'rugido' },
    unlock: { kind: 'vencer', jefe: 'alicanto' },
    startingWeapon: 'pandero',
    mods: { speedMult: 1.12, maxHp: 100, damageMult: 0.25, critBonus: 0.1 },
  },
  {
    id: 'monito',
    nameKey: 'personajes.monito',
    sprite: 'monito',
    voice: { sound: 'chillido' },
    unlock: { kind: 'llegarA', ciudad: 'puertoMontt' },
    startingWeapon: 'bolitas',
    mods: { speedMult: 1.1, maxHp: 65, hitboxMult: 0.7, dodgeChance: 0.2 },
  },
  {
    id: 'chinchilla',
    nameKey: 'personajes.chinchilla',
    sprite: 'chinchilla',
    voice: { sound: 'chillido', pitch: 1.4 },
    unlock: { kind: 'total', stat: 'sopaipillas', cantidad: 2000 },
    startingWeapon: 'trompo',
    mods: { speedMult: 1.25, maxHp: 78, hitboxMult: 0.7, dodgeChance: 0.15 },
  },
  {
    id: 'vizcacha',
    nameKey: 'personajes.vizcacha',
    sprite: 'vizcacha',
    voice: { sound: 'silbido' },
    unlock: { kind: 'total', stat: 'palomas', cantidad: 300 },
    startingWeapon: 'emboque',
    mods: { speedMult: 1.05, maxHp: 90, dodgeChance: 0.15, pickupMult: 0.3 },
  },
  {
    id: 'huemul',
    nameKey: 'personajes.huemul',
    sprite: 'huemul',
    voice: { sound: 'bramido' },
    unlock: { kind: 'llegarA', ciudad: 'coyhaique' },
    startingWeapon: 'boleadora',
    mods: { speedMult: 0.95, maxHp: 130, armor: 2 },
  },
  {
    id: 'carpintero',
    nameKey: 'personajes.carpintero',
    sprite: 'carpintero',
    voice: { sound: 'tamborileo' }, flies: true,
    unlock: { kind: 'total', stat: 'kills', cantidad: 8000 },
    startingWeapon: 'choripan',
    mods: { speedMult: 1.05, maxHp: 80, cooldownMult: -0.15 },
  },
  // ---------------- Fase 11.14: from the rest of the continent ----------------
  {
    id: 'capibara',
    nameKey: 'personajes.capibara',
    sprite: 'capibara',
    voice: { sound: 'chasquido' },
    unlock: { kind: 'llegarA', ciudad: 'chiloe' },
    startingWeapon: 'sopaipillaCaliente',
    mods: { speedMult: 0.9, maxHp: 130, armor: 1, startingTraits: [{ id: 'siesta', level: 2 }], healEvery: { kills: 60, amount: 4 } },
  },
  {
    id: 'llama',
    nameKey: 'personajes.llama',
    sprite: 'llamaPj',
    voice: { sound: 'zumbido' },
    unlock: { kind: 'total', stat: 'kills', cantidad: 15000 },
    startingWeapon: 'bolitas',
    mods: { speedMult: 1, maxHp: 140, damageMult: 0.2, pickupMult: 0.3 },
  },
  {
    id: 'tucan',
    nameKey: 'personajes.tucan',
    sprite: 'tucan',
    voice: { sound: 'graznido', pitch: 1.5 }, flies: true,
    unlock: { kind: 'total', stat: 'sopaipillas', cantidad: 10000 },
    startingWeapon: 'fuegos',
    mods: { speedMult: 1.1, maxHp: 100, critBonus: 0.1, ignoresHazards: true },
  },
  {
    id: 'jaguar',
    nameKey: 'personajes.jaguar',
    sprite: 'jaguar',
    voice: { sound: 'rugido', pitch: 0.8 },
    unlock: { kind: 'total', stat: 'kills', cantidad: 30000 },
    startingWeapon: 'elastico',
    mods: { speedMult: 1.05, maxHp: 112, damageMult: 0.35, critBonus: 0.1 },
  },
  // ---------------- Fase 11.14: special ones (myth and folklore), opened by the pasajes ----------------
  {
    id: 'caleuchito',
    nameKey: 'personajes.caleuchito',
    sprite: 'caleuchito',
    voice: { sound: 'aullido' }, flies: true,
    unlock: { kind: 'pasaje', ganados: 1 },
    startingWeapon: 'cables',
    mods: { speedMult: 1.05, maxHp: 70, dodgeChance: 0.25, ignoresHazards: true },
  },
  {
    id: 'dieciocho',
    nameKey: 'personajes.dieciocho',
    sprite: 'dieciocho',
    voice: { sound: 'guau', pitch: 1.1 },
    unlock: { kind: 'total', stat: 'sopaipillas', cantidad: 30000 },
    startingWeapon: 'volantin',
    mods: { maxHp: 100, startingTraits: [{ id: 'laJauria', level: 2 }] },
  },
  {
    id: 'pillan',
    nameKey: 'personajes.pillan',
    sprite: 'pillan',
    voice: { sound: 'guau', pitch: 0.7 },
    unlock: { kind: 'pasaje', ganados: 2 },
    startingWeapon: 'sopaipillaCaliente',
    mods: { maxHp: 100, damageMult: 0.1, aura: { dps: 14, radius: 38 } },
  },
  {
    id: 'trauco',
    nameKey: 'personajes.trauco',
    sprite: 'trauco',
    voice: { sound: 'risa' },
    unlock: { kind: 'pasaje', ganados: 3 },
    startingWeapon: 'pandero',
    mods: { speedMult: 0.9, maxHp: 110, hitboxMult: 0.8, damageMult: 0.3 },
  },
];

/**
 * Fase 12.6: the characters of the document, each taking its starting weapon, passive and unlock
 * (adapted to Chile). The rest of the document's cast comes with their weapons (12.8).
 */
const g = (stat: CharacterGrowth['stat'], step: number, every: number, max: number): CharacterGrowth => ({ stat, step, every, max });

/** The animals of before wearing the document's characters whose weapons arrived in 12.8. */
const viejo = (id: string, over: Pick<CharacterDef, 'unlock' | 'startingWeapon' | 'mods'>): CharacterDef => {
  const o = ANTIGUOS.find((a) => a.id === id);
  if (!o) throw new Error(id);
  return { ...o, ...over };
};
const masProyectiles = [g('projectiles', 1, 20, 3)];

const NUEVOS: readonly CharacterDef[] = [
  // Pugnala
  viejo('jaguar', { unlock: { kind: 'nivel', nivel: 1 }, startingWeapon: 'fiera', mods: { growth: [g('damageMult', 0.01, 1, 0.99)] } }),
  // Poppea
  viejo('pudu', { unlock: { kind: 'nivel', nivel: 2 }, startingWeapon: 'animita', mods: { growth: [g('durationMult', 0.01, 1, 0.99)] } }),
  // Mortaccio, Yatta Cavallo, Bianca Ramba, O'Sole Meeo
  viejo('trauco', { unlock: { kind: 'total', stat: 'kills', cantidad: 3000 }, startingWeapon: 'caracu', mods: { growth: masProyectiles } }),
  viejo('chinchilla', { unlock: { kind: 'total', stat: 'kills', cantidad: 5000 }, startingWeapon: 'cuete', mods: { growth: masProyectiles } }),
  viejo('guanaco', { unlock: { kind: 'total', stat: 'kills', cantidad: 8000 }, startingWeapon: 'carretilla', mods: { growth: masProyectiles } }),
  viejo('tucan', { unlock: { kind: 'total', stat: 'kills', cantidad: 12000 }, startingWeapon: 'polvoDeEstrellas', mods: { growth: masProyectiles } }),
  // Don Ambrojoe
  viejo('carpintero', { unlock: { kind: 'total', stat: 'kills', cantidad: 20000 }, startingWeapon: 'cachureos', mods: { projectiles: 1, pickupMult: 0.25, greed: 0.25 } }),
  // Divano
  viejo('pillan', { unlock: { kind: 'evolucion', arma: 'escapulario' }, startingWeapon: 'escapulario', mods: { armor: 1, greed: -0.5 } }),
  // Zi'Assunta
  viejo('dieciocho', { unlock: { kind: 'nivel', nivel: 4 }, startingWeapon: 'puelche', mods: { growth: [g('damageMult', 0.005, 1, 0.99), g('projSpeedMult', 0.005, 1, 0.99), g('durationMult', 0.005, 1, 0.99), g('areaMult', 0.005, 1, 0.99)] } }),
  // Roberto Murciélago
  viejo('chingue', { unlock: { kind: 'evolucion', arma: 'queltehues' }, startingWeapon: 'queltehues', mods: {} }),
];

const NUEVOS2: readonly CharacterDef[] = [
  // Reina Sigma
  { id: 'cisne', nameKey: 'personajes.cisne', sprite: 'cisne', voice: { sound: 'graznido', pitch: 0.7 }, flies: true, unlock: { kind: 'coleccion' }, startingWeapon: 'sableDelRoto', mods: { damageMult: 0.05, speedMult: 1.05, areaMult: 1.05, pickupMult: 0.1 } },
  // Zi'Appunta
  { id: 'tricahue', nameKey: 'personajes.tricahue', sprite: 'tricahue', voice: { sound: 'chillido', pitch: 1.8 }, flies: true, unlock: { kind: 'evolucion', arma: 'perdigones' }, startingWeapon: 'perdigones', mods: { speedMult: 1.1, pickupMult: 0.25 } },
  // Gran Alborotador
  { id: 'huina', nameKey: 'personajes.huina', sprite: 'huina', voice: { sound: 'miau', pitch: 1.4 }, unlock: { kind: 'evolucion', arma: 'luzMala' }, startingWeapon: 'luzMala', mods: { speedMult: 1.2, greed: 0.3 } },
  // Eeta Lunar
  { id: 'lechuza', nameKey: 'personajes.lechuza', sprite: 'lechuza', voice: { sound: 'arrullo', pitch: 0.6 }, flies: true, unlock: { kind: 'nivel', nivel: 2 }, startingWeapon: 'cuecaHelada', mods: { armor: 2 } },
  // Santa Ladonna
  { id: 'quique', nameKey: 'personajes.quique', sprite: 'quique', voice: { sound: 'chillido', pitch: 0.7 }, unlock: { kind: 'nivel', nivel: 3 }, startingWeapon: 'lanzaDeToqui', mods: { cooldownMult: -0.7 } },
  // Gazebo
  { id: 'nandu', nameKey: 'personajes.nandu', sprite: 'nanduPj', voice: { sound: 'bramido', pitch: 1.5 }, unlock: { kind: 'nivel', nivel: 4 }, startingWeapon: 'pachamama', mods: { speedMult: 1.5 } },
  // Chula-Reh
  { id: 'coipo', nameKey: 'personajes.coipo', sprite: 'coipo', voice: { sound: 'chasquido', pitch: 1.4 }, unlock: { kind: 'evolucion', arma: 'piedraDeLaMachi' }, startingWeapon: 'piedraDeLaMachi', mods: { extraRerolls: 7 } },
  // Tipo del espacio
  { id: 'chilla', nameKey: 'personajes.chilla', sprite: 'chilla', voice: { sound: 'yip', pitch: 1.4 }, unlock: { kind: 'nivel', nivel: 5 }, startingWeapon: 'neon', mods: { speedMult: 1.4 } },
];

/** The secrets: they open with feats, not with lucas. */
const SECRETOS: readonly CharacterDef[] = [
  { id: 'chucao', nameKey: 'personajes.chucao', sprite: 'chucao', voice: { sound: 'chillido', pitch: 1.6 }, unlock: { kind: 'hora', nivel: 1 }, startingWeapon: 'alasDeJote', mods: { speedMult: 1.05 } },
  { id: 'picaflor', nameKey: 'personajes.picaflor', sprite: 'picaflor', voice: { sound: 'zumbido', pitch: 1.8 }, flies: true, unlock: { kind: 'hora', nivel: 2 }, startingWeapon: 'palomaBlanca', mods: { speedMult: 1.15 } },
  { id: 'sapito', nameKey: 'personajes.sapito', sprite: 'sapito', voice: { sound: 'balido', pitch: 1.8 }, unlock: { kind: 'hora', nivel: 3 }, startingWeapon: 'palomaVandala', mods: { maxHp: 85, speedMult: 1.05 } },
  { id: 'lagartija', nameKey: 'personajes.lagartija', sprite: 'lagartija', voice: { sound: 'siseo', pitch: 1.3 }, unlock: { kind: 'hora', nivel: 4 }, startingWeapon: 'fogon', mods: { areaMult: 1.2 } },
  { id: 'loica', nameKey: 'personajes.loica', sprite: 'loica', voice: { sound: 'silbido', pitch: 1.5 }, flies: true, unlock: { kind: 'hora', nivel: 5 }, startingWeapon: 'gorrion', mods: { damageMult: 0.1 } },
  { id: 'colocolo', nameKey: 'personajes.colocolo', sprite: 'colocolo', voice: { sound: 'graznido', pitch: 1.2 }, unlock: { kind: 'horaTodos' }, startingWeapon: 'torbellino', mods: { damageMult: 0.15, maxHp: 110 } },
  { id: 'cernicalo', nameKey: 'personajes.cernicalo', sprite: 'cernicalo', voice: { sound: 'rugido', pitch: 1.6 }, flies: true, unlock: { kind: 'arcanas', cantidad: 6 }, startingWeapon: 'rayuela', mods: { speedMult: 1.1 } },
];

export const PERSONAJES: readonly CharacterDef[] = [
  // Antonio
  { id: 'quiltro', nameKey: 'personajes.quiltro', sprite: 'quiltro', unlock: { kind: 'inicio' }, startingWeapon: 'pandero', mods: { maxHp: 120, armor: 1, growth: [g('damageMult', 0.1, 10, 0.5)] } },
  // Imelda
  { id: 'quiltra', nameKey: 'personajes.quiltra', sprite: 'quiltra', voice: { sound: 'guau', pitch: 1.25 }, unlock: { kind: 'inicio' }, startingWeapon: 'elastico', mods: { growth: [g('xpMult', 0.1, 5, 0.3)] } },
  // Pasqualina
  { id: 'monito', nameKey: 'personajes.monito', sprite: 'monito', voice: { sound: 'chillido' }, unlock: { kind: 'inicio' }, startingWeapon: 'bolitas', mods: { projSpeedMult: 0.1, growth: [g('projSpeedMult', 0.1, 5, 0.2)] } },
  // Gennaro
  { id: 'zorro', nameKey: 'personajes.zorro', sprite: 'zorro', voice: { sound: 'yip' }, unlock: { kind: 'inicio' }, startingWeapon: 'choripan', mods: { maxHp: 120, projectiles: 1 } },
  // Arca
  { id: 'paloma', nameKey: 'personajes.paloma', sprite: 'palomaRebelde', voice: { sound: 'arrullo' }, flies: true, unlock: { kind: 'arma', arma: 'fuegos', nivel: 4 }, startingWeapon: 'fuegos', mods: { damageMult: 0.1, growth: [g('cooldownMult', -0.05, 10, 0.15)] } },
  // Porta
  { id: 'caleuchito', nameKey: 'personajes.caleuchito', sprite: 'caleuchito', voice: { sound: 'aullido' }, flies: true, unlock: { kind: 'arma', arma: 'cables', nivel: 4 }, startingWeapon: 'cables', mods: { areaMult: 1.3, cooldownMult: -0.9 } },
  // Lama
  { id: 'puma', nameKey: 'personajes.puma', sprite: 'pumaPj', voice: { sound: 'rugido' }, unlock: { kind: 'maldicion20' }, startingWeapon: 'rayuela', mods: { damageMult: 0.1, speedMult: 1.1, curse: 0.1, growth: [g('damageMult', 0.05, 10, 0.25), g('speedMult', 0.05, 10, 0.25), g('curse', 0.05, 10, 0.25)] } },
  // Poe
  { id: 'loboMarino', nameKey: 'personajes.loboMarino', sprite: 'loboMarinoPj', voice: { sound: 'ladridoMarino' }, unlock: { kind: 'arma', arma: 'cacerola', nivel: 7 }, startingWeapon: 'cacerola', mods: { maxHp: 70, pickupMult: 0.25 } },
  // Sor Clerici
  { id: 'capibara', nameKey: 'personajes.capibara', sprite: 'capibara', voice: { sound: 'chasquido' }, unlock: { kind: 'curar', cantidad: 1000 }, startingWeapon: 'sopaipillaCaliente', mods: { maxHp: 150, regen: 0.5 } },
  // Dommario
  { id: 'huemul', nameKey: 'personajes.huemul', sprite: 'huemul', voice: { sound: 'bramido' }, unlock: { kind: 'lucasPartida', cantidad: 5000 }, startingWeapon: 'volantin', mods: { projSpeedMult: 0.4, durationMult: 0.4, speedMult: 0.6 } },
  // Krochi
  { id: 'gato', nameKey: 'personajes.gato', sprite: 'gato', voice: { sound: 'miau' }, unlock: { kind: 'total', stat: 'kills', cantidad: 100000 }, startingWeapon: 'emboque', mods: { speedMult: 1.3, extraRevives: 1, extraReviveAt: 33 } },
  // Christine
  { id: 'vizcacha', nameKey: 'personajes.vizcacha', sprite: 'vizcacha', voice: { sound: 'silbido' }, unlock: { kind: 'arma', arma: 'ronda', nivel: 7 }, startingWeapon: 'ronda', mods: { maxHp: 50, cooldownMult: -0.25, damageMult: -0.35 } },
  // Giovanna
  { id: 'condor', nameKey: 'personajes.condor', sprite: 'condor', voice: { sound: 'siseo' }, flies: true, unlock: { kind: 'nivel', nivel: 2 }, startingWeapon: 'trompo', mods: { growth: [g('projSpeedMult', 0.01, 1, 0.99)] } },
  // Concetta
  { id: 'pinguino', nameKey: 'personajes.pinguino', sprite: 'pinguino', voice: { sound: 'rebuzno' }, unlock: { kind: 'nivel', nivel: 3 }, startingWeapon: 'chaya', mods: { curse: 0.1, slides: true, immuneSlow: true, immuneWind: true, growth: [g('areaMult', 0.01, 1, 0.99)] } },
  // Gallo Valletto
  { id: 'flamenco', nameKey: 'personajes.flamenco', sprite: 'flamenco', voice: { sound: 'graznido' }, flies: true, unlock: { kind: 'nivel', nivel: 5 }, startingWeapon: 'guau', mods: { xpMult: 0.1, durationMult: 0.1, cooldownMult: -0.1, greed: -0.5 } },
  // Gyorunton (secret)
  { id: 'llama', nameKey: 'personajes.llama', sprite: 'llamaPj', voice: { sound: 'zumbido' }, unlock: { kind: 'evolucion', arma: 'boleadora' }, startingWeapon: 'boleadora', mods: {} },
  ...NUEVOS,
  ...NUEVOS2,
  ...SECRETOS,
];

/** The animals waiting for the document's other slots. */
export const PERSONAJES_RESERVADOS: readonly CharacterDef[] = ANTIGUOS.filter((a) => !PERSONAJES.some((p) => p.id === a.id));
