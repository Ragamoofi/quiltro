import type { Sfx } from '../audio/sfx.ts';
import type { Rng } from '../core/rng.ts';
import type { Build, Stats } from './build.ts';
import type { Enemies, Enemy } from './entities/enemies.ts';
import type { PasajeEnCurso } from '../data/pasajes.ts';
import type { Food } from './entities/food.ts';
import type { Player } from './entities/player.ts';
import type { DamageNumbers } from './fx/damageNumbers.ts';
import type { Particles } from './fx/particles.ts';
import type { ScreenFx } from './fx/screenFx.ts';
import type { Shake } from './fx/shake.ts';
import type { Clouds } from './systems/clouds.ts';
import type { EnemyShots } from './systems/enemyShots.ts';
import type { SpatialGrid } from './systems/spatialGrid.ts';
import type { Telegraphs } from './systems/telegraphs.ts';

/** Everything a system may need during a run, passed instead of globals. */
export interface RunContext {
  readonly fair?: import('./systems/fairChallenge.ts').FairChallenge;
  /**
   * Three random streams, all from the run's seed. `rngDirector` decides what
   * attacks and when (enemies, elites, flocks, bosses, hazards) and `rngCards`
   * deals the level-up and box cards, so the Ruta del día gives everybody the
   * same trip. `rng` is for everything cosmetic or skill-dependent (crits,
   * loot, particles).
   */
  readonly rng: Rng;
  readonly rngDirector: Rng;
  readonly rngCards: Rng;
  readonly sfx: Sfx;
  readonly particles: Particles;
  readonly numbers: DamageNumbers;
  readonly shake: Shake;
  readonly screen: ScreenFx;
  readonly grid: SpatialGrid;
  readonly player: Player;
  readonly enemies: Enemies;
  readonly food: Food;
  /** The difficulty of this trip (Fase 11.6). */
  readonly pasaje: PasajeEnCurso;
  /** Upgrade ranks bought and stage of this trip, for the extra toughness. */
  readonly rangos?: number;
  readonly nivel?: number;
  readonly build: Build;
  readonly telegraphs: Telegraphs;
  readonly shots: EnemyShots;
  readonly clouds: Clouds;
  /** Patagonian wind, px/s, pushes the dog, enemies and projectiles. */
  readonly wind: { x: number; y: number };
  /** Passive totals from the build; refresh with `refreshMods()` after any change. */
  mods: Stats;
  refreshMods(): void;
  /** Seconds since the run started (game time). */
  time: number;
  readonly stats: {
    kills: number;
    food: number;
    damageTaken: number;
    /** Damage dealt per weapon id (end screen bars). */
    damageBy: Record<string, number>;
    /** Damage the dog took per source (enemy id, boss id or hazard); used by the balance bot. */
    damageFrom: Record<string, number>;
    /** What dealt the last hit (the cause of death when the dog dies). */
    lastHit: string;
    killsBy: Record<string, number>;
    chests: number;
  /** Life healed in the trip, and whether 20 minutes were survived with Mal de ojo at 10 % or more. */
  healed: number;
  curse20: boolean;
  /** The boss of minute 25 of the level has been beaten (opens Hora punta). */
  stageBossDown: boolean;
  bossesBeaten: string[];
    /** The dog did not move during the Temblor event ("Ni se inmutó"). */
    temblorQuieto: boolean;
  };
  /** `wallet`: sopaipillas you carry (one per piece of food eaten), to pay the chests. */
  readonly progress: { level: number; xp: number; lucas: number; bosses: number; wallet: number };
  /** Called for every enemy killed, with the weapon that did it. */
  onKill(e: Enemy, source: string): void;
  /** An achievement was earned (announced once). */
  achieve(id: string): void;
  /** Freeze the simulation for a few milliseconds (hit-stop). */
  hitstop(seconds: number): void;
  /** Show a big banner text (and an optional smaller line) for a moment. */
  banner(text: string, color?: string, subtitle?: string): void;
  /** A Caja del Almacén was touched. */
  openCaja(golden: boolean): void;
  /** Boxes opened in earlier trips (a brand-new save gets fixed first boxes). */
  readonly chestsBefore: number;
  /** 30 / minutes of the trip (2 in 15 minutes): the document's times are real time × this, and experience is worth this much more. */
  readonly comp: number;
  /** Minutes the trip lasts (see data/oleadas.ts `segundoDoc`). */
  readonly duracion: number;
  /** Id del jefe del nivel jugado (para los sobres del álbum). */
  readonly jefeNivel: string;
  /** Debug toggles. */
  readonly debug: { invincible: boolean; hitboxes: boolean };
}
