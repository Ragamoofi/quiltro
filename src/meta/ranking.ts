/**
 * Ranking de daño: la partida con más daño de cada jugador en cada mapa (nivel), haya terminado o no.
 *
 * Usa la misma base de datos del álbum (mismo dominio, así que también el mismo usuario). Primero se
 * anota en el equipo y después se sube; sin internet queda pendiente. En este computador
 * (localhost) la base es de mentira: las pruebas nunca salen al ranking real.
 * Las reglas de la base están en el repositorio del álbum (database.rules.json, "quiltroTop").
 *
 * Contra puntajes inventados: al empezar cada partida la base anota su hora ("quiltroRun") y solo
 * acepta una marca si ya pasó al menos la mitad del tiempo jugado (el modo acelerado corre al doble)
 * y el daño cabe en ese tiempo. El límite es muy holgado a propósito: es mejor que se cuele una trampa
 * a rechazar un récord de verdad. No impide toda trampa: el juego corre en el equipo del jugador.
 */
import type { Store } from './save.ts';

export const MAPAS = [1, 2, 3, 4, 5] as const;
export const KEY = 'quiltro.top';
const MOCK_KEY = 'quiltro.top.mock';
const NAME_MAX = 16;
const DANO_MAX = 1e12;

export interface Marca {
  /** Daño hecho en la partida. */
  d: number;
  /** Personaje. */
  c: string;
  t: number;
  /** Segundos de juego que duró. */
  s?: number;
  /** Partida (la base sabe a qué hora empezó). */
  r?: string;
}

export interface Fila extends Marca {
  uid: string;
  /** Nombre que se muestra. */
  a: string;
  nivel: number;
}

interface Guardado {
  nombre: string;
  mias: Record<string, Marca>;
  /** Lo último que se subió de cada mapa. */
  subidas: Record<string, string>;
}

function browserStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function leerJson(store: Store | null, key: string): unknown {
  try {
    return JSON.parse(store?.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export function leer(store: Store | null = browserStore()): Guardado {
  const raw = (leerJson(store, KEY) ?? {}) as Partial<Guardado>;
  return { nombre: typeof raw.nombre === 'string' ? raw.nombre : '', mias: raw.mias ?? {}, subidas: raw.subidas ?? {} };
}

function escribir(g: Guardado, store: Store | null): void {
  try {
    store?.setItem(KEY, JSON.stringify(g));
  } catch {
    // Sin espacio o navegación privada: el ranking no se guarda.
  }
}

/** Solo letras que la fuente del juego sabe dibujar. */
export function limpiarNombre(nombre: string): string {
  return nombre
    .replace(/[^0-9a-zA-ZñÑáéíóúüÁÉÍÓÚÜ .-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX)
    .trim();
}

export const danoTotal = (damageBy: Readonly<Record<string, number>>): number =>
  Math.min(DANO_MAX, Math.round(Object.values(damageBy).reduce((a, v) => a + (Number.isFinite(v) && v > 0 ? v : 0), 0)));

export const idPartida = (seed: number): string => `p${(seed >>> 0).toString(36)}`;

export interface Partida {
  seed: number;
  segundos: number;
}

/** Anota la partida si es la mejor del jugador en ese mapa. Devuelve true si mejoró. */
export function anotar(nivel: number, dano: number, personaje: string, store: Store | null = browserStore(), now = Date.now(), partida?: Partida): boolean {
  if (!(MAPAS as readonly number[]).includes(nivel) || !(dano > 0)) return false;
  const g = leer(store);
  if ((g.mias[nivel]?.d ?? 0) >= dano) return false;
  g.mias[nivel] = {
    d: Math.min(DANO_MAX, Math.round(dano)),
    c: personaje,
    t: now,
    ...(partida ? { s: Math.max(1, Math.ceil(partida.segundos)), r: idPartida(partida.seed) } : {}),
  };
  escribir(g, store);
  return true;
}

/** Ordena las filas de la base: de un mapa, o de todos (la mejor de cada jugador). */
export function ordenar(base: unknown, mapa: number | null, cuantos = 5): Fila[] {
  const mejores = new Map<string, Fila>();
  for (const nivel of mapa === null ? MAPAS : [mapa]) {
    // Con claves numéricas la base puede responder un arreglo: sirve igual.
    const deMapa = (base as Record<string, Record<string, Partial<Fila>> | null> | null)?.[nivel];
    for (const [uid, v] of Object.entries(deMapa ?? {})) {
      if (!v || typeof v.a !== 'string' || typeof v.d !== 'number' || !(v.d > 0)) continue;
      if ((mejores.get(uid)?.d ?? 0) >= v.d) continue;
      mejores.set(uid, { uid, a: limpiarNombre(v.a) || '???', d: v.d, c: v.c ?? '', t: v.t ?? 0, nivel });
    }
  }
  return [...mejores.values()].sort((a, b) => b.d - a.d || a.t - b.t).slice(0, cuantos);
}

// ---------- la base ----------

interface Base {
  uid: string;
  leer(): Promise<unknown>;
  /** El alias que el jugador usa en el álbum, si tiene. */
  alias(): Promise<string>;
  subir(nivel: number, fila: { a: string } & Marca): Promise<void>;
  /** Anota en la base la hora en que empezó una partida; si ya estaba, no cambia. */
  abrir(r: string): Promise<void>;
}

const FB_CONFIG = {
  apiKey: 'AIzaSyCskYKa6S-_5RugZ1JoUkzqTBSDEzTqX9k',
  authDomain: 'album-7465b.firebaseapp.com',
  databaseURL: 'https://album-7465b-default-rtdb.firebaseio.com',
  projectId: 'album-7465b',
  appId: '1:873697536374:web:31a914f0cd2a8e2d7c7257',
};
const FB_ROOT = 'https://www.gstatic.com/firebasejs/10.14.1/';

/* Lo justo de Firebase que se usa aquí: se carga de internet solo cuando hace falta. */
interface FbApp {
  initializeApp(config: object): object;
}
interface FbAuth {
  getAuth(app: object): { currentUser: { uid: string } | null; authStateReady(): Promise<void> };
  signInAnonymously(auth: object): Promise<{ user: { uid: string } }>;
}
interface FbDb {
  getDatabase(app: object): object;
  ref(db: object, path: string): object;
  get(ref: object): Promise<{ val(): unknown }>;
  set(ref: object, value: unknown): Promise<void>;
  serverTimestamp(): object;
}

async function firebase(): Promise<Base> {
  const [appApi, A, D] = (await Promise.all(
    ['firebase-app.js', 'firebase-auth.js', 'firebase-database.js'].map((f) => import(/* @vite-ignore */ FB_ROOT + f)),
  )) as [FbApp, FbAuth, FbDb];
  const app = appApi.initializeApp(FB_CONFIG);
  const auth = A.getAuth(app);
  await auth.authStateReady();
  const uid = (auth.currentUser ?? (await A.signInAnonymously(auth)).user).uid;
  const db = D.getDatabase(app);
  const val = async (path: string): Promise<unknown> => (await D.get(D.ref(db, path))).val();
  return {
    uid,
    leer: () => val('quiltroTop'),
    alias: async () => String((await val(`players/${uid}/a`).catch(() => null)) ?? ''),
    subir: (nivel, fila) => D.set(D.ref(db, `quiltroTop/${nivel}/${uid}`), fila),
    abrir: (r) => D.set(D.ref(db, `quiltroRun/${uid}/${r}`), D.serverTimestamp()),
  };
}

function deMentira(store: Store | null): Base {
  const todo = (): Record<string, Record<string, unknown>> => (leerJson(store, MOCK_KEY) ?? {}) as Record<string, Record<string, unknown>>;
  return {
    uid: 'local',
    leer: async () => todo(),
    alias: async () => '',
    subir: async (nivel, fila) => {
      const t = todo();
      (t[nivel] ??= {}).local = fila;
      store?.setItem(MOCK_KEY, JSON.stringify(t));
    },
    abrir: async () => undefined,
  };
}

let conectando: Promise<Base> | null = null;
function base(): Promise<Base> {
  const local = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  conectando ??= (local ? Promise.resolve(deMentira(browserStore())) : firebase()).catch((err: unknown) => {
    conectando = null;
    throw err;
  });
  return conectando;
}

/** El nombre del álbum guardado en este navegador, por si todavía no se ha publicado. */
function aliasLocal(store: Store | null): string {
  return String((leerJson(store, 'chile-album-v1') as { alias?: string } | null)?.alias ?? '');
}

/** El alias del álbum manda siempre; solo quien no tiene puede elegir un nombre aquí. */
export function elegirNombre(album: string, propio: string, uid: string): { nombre: string; delAlbum: boolean } {
  const alias = limpiarNombre(album);
  if (alias.length >= 2) return { nombre: alias, delAlbum: true };
  return { nombre: limpiarNombre(propio) || `Quiltro ${limpiarNombre(uid).slice(0, 4).toUpperCase()}`, delAlbum: false };
}

const miNombre = async (b: Base, store: Store | null): Promise<{ nombre: string; delAlbum: boolean }> =>
  elegirNombre((await b.alias()) || aliasLocal(store), leer(store).nombre, b.uid);

/**
 * Las marcas hechas con la versión anterior no guardaban la duración: se les pone la más corta que
 * la base acepta para ese daño, para que no se pierdan.
 */
export function completar(m: Marca): Marca {
  if (m.s && m.r) return m;
  return { ...m, s: Math.max(1, Math.ceil(Math.cbrt(Math.max(0, m.d - 2e6) * 4))), r: 'antes' };
}

/** Sube las marcas que falten. */
async function subirPendientes(b: Base, store: Store | null): Promise<{ nombre: string; delAlbum: boolean }> {
  const quien = await miNombre(b, store);
  const { nombre } = quien;
  const g = leer(store);
  for (const nivel of MAPAS) {
    const m = g.mias[nivel];
    if (!m) continue;
    const firma = `${nombre}|${m.d}`;
    if (g.subidas[nivel] === firma) continue;
    const fila = completar(m);
    // Por si la partida empezó sin internet. No se espera: si ya estaba anotada, la base la rechaza.
    void b.abrir(fila.r as string).catch(() => undefined);
    try {
      await b.subir(nivel, { a: nombre, ...fila });
      g.subidas[nivel] = firma;
      escribir({ ...leer(store), subidas: g.subidas }, store);
    } catch {
      // Ya hay una marca mejor de este usuario, o la base todavía no la acepta: se reintenta después.
    }
  }
  return quien;
}

export interface Tabla {
  base: unknown;
  uid: string;
  nombre: string;
  /** El nombre es el alias del álbum: aquí no se cambia. */
  delAlbum: boolean;
}

/** Sube lo pendiente y trae el ranking. Falla si no hay internet o la base no tiene las reglas. */
export async function traer(store: Store | null = browserStore()): Promise<Tabla> {
  const b = await base();
  const quien = await subirPendientes(b, store);
  return { base: await b.leer(), uid: b.uid, ...quien };
}

export function ponerNombre(nombre: string, store: Store | null = browserStore()): boolean {
  const limpio = limpiarNombre(nombre);
  if (limpio.length < 2) return false;
  escribir({ ...leer(store), nombre: limpio }, store);
  return true;
}

/** Empieza una partida: la base anota la hora. */
export function abrirPartida(seed: number): void {
  void base()
    .then((b) => b.abrir(idPartida(seed)))
    .catch(() => undefined);
}

/** Fin de partida (o se cerró el juego): anotar y subir sin molestar. */
export function registrarPartida(nivel: number, damageBy: Readonly<Record<string, number>>, personaje: string, partida: Partida): boolean {
  const mejoro = anotar(nivel, danoTotal(damageBy), personaje, browserStore(), Date.now(), partida);
  if (mejoro) void traer().catch(() => undefined);
  return mejoro;
}
