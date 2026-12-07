/**
 * Sobres para "CHILE · Álbum Tributo": muy de vez en cuando un enemigo suelta un sobre.
 * Los dos juegos viven en el mismo dominio, así que se pasan por localStorage: aquí solo se
 * suman (contadores que nunca bajan) y el álbum anota cuántos ya entregó.
 *
 * El azar es Math.random a propósito: no toca la semilla de la Ruta del día.
 */
import { dailyKey } from './daily.ts';
import type { Store } from './save.ts';

export type SobreKind = 'normal' | 'dorado';
/** Quién cayó: un enemigo común, un jefe chico (élite o guardián) o el jefe del nivel. */
export type SobreFuente = 'comun' | 'chico' | 'nivel';

export const SOBRE_PROB: Readonly<Record<SobreFuente, Readonly<Record<SobreKind, number>>>> = {
  comun: { normal: 1 / 20000, dorado: 0 },
  chico: { normal: 1 / 50, dorado: 1 / 500 },
  nivel: { normal: 1 / 6, dorado: 1 / 40 },
};

/** Lo máximo que se puede juntar en un día (de Chile). */
export const SOBRE_TOPE: Readonly<Record<SobreKind, number>> = { normal: 5, dorado: 2 };

export const SOBRE_KEY = 'quiltro.album';

export interface Buzon {
  /** Identifica este buzón: si se borra el navegador, el álbum no lo confunde con el anterior. */
  id: string;
  normal: number;
  dorado: number;
  day: string;
  hoy: Record<SobreKind, number>;
}

function browserStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

const count = (v: unknown): number => (Number.isSafeInteger(v) && (v as number) > 0 ? (v as number) : 0);

export function readBuzon(store: Store | null = browserStore(), now: Date = new Date()): Buzon {
  let raw: Partial<Buzon> = {};
  try {
    raw = (JSON.parse(store?.getItem(SOBRE_KEY) ?? 'null') as Partial<Buzon> | null) ?? {};
  } catch {
    // Dañado: se parte de nuevo.
  }
  const day = dailyKey(now);
  const sameDay = raw.day === day;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `${now.getTime().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`,
    normal: count(raw.normal),
    dorado: count(raw.dorado),
    day,
    hoy: { normal: sameDay ? count(raw.hoy?.normal) : 0, dorado: sameDay ? count(raw.hoy?.dorado) : 0 },
  };
}

/** Cuántos quedan por salir hoy, descontando los que ya están tirados en el suelo. */
export function quedanHoy(kind: SobreKind, enElSuelo = 0, store: Store | null = browserStore(), now: Date = new Date()): number {
  return Math.max(0, SOBRE_TOPE[kind] - readBuzon(store, now).hoy[kind] - enElSuelo);
}

/** Tira la suerte al caer un enemigo. */
export function sortearSobre(fuente: SobreFuente, rnd: number = Math.random()): SobreKind | null {
  const p = SOBRE_PROB[fuente];
  if (rnd < p.dorado) return 'dorado';
  return rnd < p.dorado + p.normal ? 'normal' : null;
}

/** El perro recogió un sobre: queda guardado al tiro, aunque después pierda. */
export function guardarSobre(kind: SobreKind, store: Store | null = browserStore(), now: Date = new Date()): boolean {
  if (!store) return false;
  const box = readBuzon(store, now);
  if (box.hoy[kind] >= SOBRE_TOPE[kind]) return false;
  box[kind]++;
  box.hoy[kind]++;
  try {
    store.setItem(SOBRE_KEY, JSON.stringify(box));
    return true;
  } catch {
    return false;
  }
}

/** La dirección del álbum (mismo dominio). */
export const ALBUM_PATH = '/chile-album-tributo/';
