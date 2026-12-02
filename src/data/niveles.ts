/**
 * Levels 2 to 5 (Santiago, Valparaíso, Sur y Chiloé, Patagonia): the second, third, fourth and fifth
 * stages of the enemy document (Biblioteca, Planta lechera, Torre de Gallo, Gran capilla). Same rules
 * as the Norte (data/oleadas.ts): waves per minute, bosses with a box, events, the stage boss at
 * minute 25 and La Pelada at 30:00. Enemy figures are the document's; each wears one of our drawings.
 */
import type { EnemyDef } from './enemigos.ts';
import { enemy, OLEADAS_NORTE, type EventoOleada, type OleadaDef } from './oleadas.ts';

export interface NivelDef {
  readonly n: number;
  /** i18n key under `niveles.` */
  readonly i18n: string;
  /** Index in ZONAS (the place's floor, weather and hazard) and the road it covers in its 30 minutes. */
  readonly zoneIndex: number;
  readonly desdeKm: number;
  readonly hastaKm: number;
  /** The stage's bonus movement and lucas (the document's stage bonuses). */
  readonly mov: number;
  readonly oro: number;
  /** Level the character must reach in the previous stage to open this one. */
  readonly req: number;
  readonly oleadas: readonly OleadaDef[];
  /** The boss of minute 25: beating it opens Hora punta on this level. */
  readonly jefe: string;
  readonly enjambre: string;
  readonly fantasmas: string;
  readonly muro: string;
}

const perLevel = { hpPerLevel: true } as const;
/** Tinting the reused drawings made vehicles look like blue saucers: off. */
const COLOREAR_REUSOS = false;
/** Drawings made for these enemies: they keep their own colours. */
const NUEVOS_DIBUJOS = new Set(['brujo', 'anima', 'toro', 'pillo', 'tabano', 'huillin', 'marinero', 'perro', 'gallo', 'jaiba', 'zorroEnemigo', 'huemulEnemigo', 'pinguinoEnemigo']);
const swarm = { behavior: 'recto', speed: 300 } as const;

/** The four kinds of boss every level has: shining (×10 life per level), plated, big and huge. */
/** How each big boss fights, so no two feel alike: the bus and the bulls charge, the sea lion slams, the puma leaps, the condor dives. */
const PELEA: Record<string, Partial<EnemyDef>> = {
  jefeBus: { behavior: 'embestir', attackSpeed: 520, params: { hornTime: 0.7 } },
  toro: { behavior: 'embestir', attackSpeed: 480, params: { hornTime: 0.6 } },
  jefeLobo: { behavior: 'aplastar' },
  jefeCamahueto: { behavior: 'cargar', attackSpeed: 560, params: { hornTime: 0.5 } },
  jefePuma: { behavior: 'mirada', attackSpeed: 540, params: { slow: 0.2, gazeTime: 1 } },
  jefeCondor: { behavior: 'picada', attackSpeed: 430, params: { diveEvery: 3 } },
};

function jefes(p: string, look: string, tint: number, jefeLook: string, grandeLook: string): EnemyDef[] {
  const big = (l: string): { tint?: number; scale: number } => (l === look ? { tint, scale: 1.7 } : { scale: l === 'toro' ? 1.8 : 1 });
  return [
    enemy(p + 'Lum', look, 10, 5, 140, 0.5, 30, { ...perLevel, tint: 0xfff2a0, scale: 1.3 }),
    enemy(p + 'Pla', look, 20, 10, 140, 0.5, 30, { ...perLevel, tint: 0xe0e8f0, scale: 1.3 }),
    enemy(p + 'Jefe', jefeLook, 60, 11, 170, 0.1, 30, { ...perLevel, ...big(jefeLook), ...(PELEA[jefeLook] ?? {}) }),
    enemy(p + 'Grande', grandeLook, 200, 20, 180, 0, 50, { ...perLevel, ...big(grandeLook), ...(PELEA[grandeLook] ?? {}) }),
  ];
}

function nivel(
  defs: Record<string, [string, number, number, number, number, number]>,
  filas: string[],
  abbr: string,
  ids: Record<string, string>,
  tint: number,
): { enemigos: EnemyDef[]; oleadas: OleadaDef[] } {
  const enemigos: EnemyDef[] = [];
  for (const [k, [look, hp, dmg, spd, knock, xp]] of Object.entries(defs)) enemigos.push(enemy(abbr + k, look, hp, dmg, spd, knock, xp, NUEVOS_DIBUJOS.has(look) || !COLOREAR_REUSOS ? {} : { tint }));
  const lista = (s: string): string[] => (s === '-' ? [] : s.split(',').map((x) => ids[x] ?? abbr + x));
  const ev: Record<string, EventoOleada> = { e: 'enjambre', f: 'fantasmas', m: 'flores' };
  const oleadas = filas.map((fila): OleadaDef => {
    const [en, min, int, jf = '-', ev1 = '-', stage = ''] = fila.split('|');
    const events = ev1 === '-' ? undefined : ev1.split('').map((c) => ev[c] as EventoOleada);
    const bosses = lista(jf);
    const more: { bosses?: string[]; events?: EventoOleada[]; stageBoss?: { id: string; hpPerLevel: number } } = {};
    if (bosses.length) more.bosses = bosses;
    if (events) more.events = events;
    if (stage) more.stageBoss = { id: stage.split(':')[0] as string, hpPerLevel: Number(stage.split(':')[1]) };
    return { enemies: lista(en as string), min: Number(min), interval: Number(int), ...more };
  });
  return { enemigos, oleadas };
}

// ---------------------------------------------------------------- 2. Santiago (Biblioteca)
const sant = nivel(
  {
    Paloma: ['paloma', 5, 5, 140, 1, 1],
    Rata: ['rata', 1, 2, 160, 1, 1],
    RataG: ['rata', 13, 4, 160, 1, 1],
    Momia: ['momia', 15, 3, 140, 1, 2],
    Micro: ['colectivo', 70, 8, 100, 0.3, 2],
    Pichon: ['paloma', 3, 3, 200, 1, 2],
    Gaviota: ['gaviota', 25, 1, 240, 1, 2],
    Brujo: ['brujo', 220, 14, 130, 0.8, 3],
    Fantasma: ['anima', 10, 5, 200, 0, 1.5],
    Bus: ['micro', 150, 10, 100, 0.3, 2.5],
    Chonchon: ['chonchon', 500, 20, 200, 1.5, 3],
    Perro: ['perro', 180, 8, 150, 1, 2.5],
  },
  [
    'Paloma|50|3|Lum',
    'Paloma|80|3',
    'Paloma,Rata|100|4|-|me',
    'Momia|60|4|Jefe',
    'Paloma,Momia|110|4',
    'Momia|100|4|Jefe|e',
    'Micro,Rata|30|2|Lum',
    'Micro,Rata|80|2|Lum',
    'RataG,Fantasma|80|1|Jefe',
    'Momia,Fantasma|200|0.5|Lum',
    'RataG|100|0.5|Jefe',
    'Gaviota,Pichon|120|2|Jefe',
    'Gaviota,Micro|80|1|Lum|me',
    'Momia,Micro|120|0.5|Jefe',
    'Momia,Perro,RataG|300|0.1|Pla',
    'Gaviota|100|0.1|Grande|e',
    'Brujo,Micro,Bus|100|1|Lum',
    'Brujo,Rata|200|1|Lum',
    'Brujo,Pichon|60|0.5|Grande',
    'Brujo,Bus|120|0.5',
    'Pichon,Bus|100|0.1|Grande|e',
    'Pichon|100|0.1',
    'Chonchon,Pichon|80|1|Lum',
    'Micro,Bus,Chonchon|120|0.1|Jefe',
    'Chonchon|300|0.1',
    'Fantasma,Brujo,RataG|300|0.1|-|-|taco:200',
    'Perro|100|0.1|Grande',
    'Gaviota,Perro|300|0.1|Grande',
    'Brujo,Gaviota|250|0.1|Grande',
    'Momia,Gaviota,Brujo,Chonchon|250|0.1|Jefe,Jefe',
  ],
  's',
  { Lum: 'sLum', Pla: 'sPla', Jefe: 'sJefe', Grande: 'sGrande' },
  0xc4d8ff,
);

// ---------------------------------------------------------------- 3. Valparaíso (Planta lechera)
const valpo = nivel(
  {
    Gaviota: ['gaviota', 5, 4, 140, 1, 1],
    Rata: ['rata', 15, 6, 100, 1, 2],
    Paloma: ['paloma', 10, 5, 140, 1, 2],
    Lobo: ['loboMarino', 120, 7, 100, 0, 2.5],
    Toro: ['toro', 250, 10, 130, 0.5, 2.75],
    ToroVeloz: ['toro', 250, 10, 280, 0.5, 2.75],
    Ninja: ['pillo', 150, 8, 200, 1, 2.5],
    Meloncillo: ['jaiba', 300, 11, 100, 0, 3],
    GaviotaG: ['gaviota', 150, 8, 100, 1, 2.5],
    Hacha: ['micro', 300, 15, 140, 0, 2.5],
    Lanza: ['colectivo', 300, 15, 160, 1, 3],
    Golem: ['micro', 700, 20, 140, 0, 3],
    Gallo: ['gallo', 700, 15, 140, 0, 3],
    Diablo: ['jaiba', 150, 10, 100, 0, 1.75],
    Pillo: ['pillo', 15, 10, 100, 1, 2],
    Cabo: ['micro', 700, 20, 140, 0, 3],
  },
  [
    'Gaviota|20|1',
    'Gaviota|30|1|Lum|e',
    'Gaviota,Rata|40|0.5|-|e',
    'Rata,Paloma,Gaviota|40|0.25|Jefe|m',
    'Rata,Gaviota|25|0.25|-|e',
    'Lobo,Paloma|10|1|Jefe|e',
    'Gaviota,Lobo|30|0.5|-|e',
    'Gaviota,Rata|60|0.5|Jefe|m',
    'Ninja,Pillo|50|1.5',
    'Toro,Paloma|30|0.5|Jefe|e',
    'Toro,Diablo|20|0.5|Jefe',
    'Ninja,Pillo|100|0.5',
    'Ninja,Diablo,Rata|20|1|Grande',
    'GaviotaG,Rata|200|0.1',
    'GaviotaG,Meloncillo|150|0.5',
    'Hacha,Meloncillo,Diablo|50|0.5',
    'Meloncillo,Lanza|80|0.5|Grande',
    'Lanza,ToroVeloz|40|0.1',
    'Hacha,ToroVeloz|80|0.5|Grande',
    'Lanza,GaviotaG|80|0.5|-|e',
    'Golem,GaviotaG,Gaviota|100|0.1|Grande',
    'Ninja,Diablo|200|0.1',
    'Meloncillo|200|0.1|Grande',
    'Toro,ToroVeloz|200|0.1|Jefe',
    'Hacha,Lanza,Meloncillo|200|0.1|Grande',
    'Cabo|100|0.1|Colosal',
    'Gallo,ToroVeloz|150|0.1',
    'Gallo,Cabo|150|0.1|Grande',
    'Toro,Meloncillo|10|0.1|Jefe,Jefe',
    'Golem|10|0.1|Grande',
  ],
  'v',
  { Lum: 'vLum', Pla: 'vPla', Jefe: 'vJefe', Grande: 'vGrande', Colosal: 'vColosal' },
  0xffd9a8,
);

// ---------------------------------------------------------------- 4. Sur y Chiloé (Torre de Gallo)
const sur = nivel(
  {
    Tabano: ['tabano', 6, 5, 140, 1, 1],
    Mosca: ['tabano', 10, 5, 140, 1, 1],
    Escarlata: ['camahueto', 15, 5, 100, 1, 1],
    Esqueleto: ['camahueto', 15, 10, 100, 1, 2],
    Calaveron: ['basilisco', 30, 10, 100, 0.3, 2],
    Cabezon: ['huillin', 70, 8, 100, 0.3, 2],
    Diablillo: ['camahueto', 70, 8, 100, 0.3, 2],
    Harzia: ['chonchon', 25, 1, 240, 1, 2],
    Camaron: ['tabano', 20, 8, 200, 0.6, 2],
    Mago: ['basilisco', 220, 14, 130, 0, 3],
    Alado: ['chonchon', 350, 10, 160, 0, 2.5],
    Arconte: ['camahueto', 500, 20, 200, 1.5, 3],
    Golem: ['loboMarino', 900, 20, 200, 0, 3],
    Manticora: ['basilisco', 700, 15, 140, 0, 3],
    Murcielago: ['chonchon', 5, 5, 140, 1, 1],
    Fantasma: ['marinero', 10, 5, 200, 0, 1.5],
  },
  [
    'Tabano|50|3|-|e',
    'Tabano,Mosca|80|3|Lum',
    'Tabano,Murcielago|100|4|-|e',
    'Escarlata|60|4|Jefe',
    'Tabano,Esqueleto|110|4|Jefe',
    'Calaveron,Escarlata|100|4|Jefe|e',
    'Cabezon,Mosca|60|2|-|e',
    'Diablillo,Murcielago|80|2|-|e',
    'Mosca,Fantasma|80|1|Jefe',
    'Cabezon,Fantasma|200|0.5|Lum',
    'Camaron|100|0.5|Grande',
    'Harzia,Camaron|60|2',
    'Harzia,Diablillo|80|1|Jefe',
    'Harzia,Diablillo|120|0.5|Grande',
    'Cabezon,Harzia,Fantasma|300|0.1|Jefe',
    'Harzia|100|0.1|Grande|e',
    'Mago|100|1|Jefe',
    'Mago,Camaron|100|0.8',
    'Alado,Camaron|60|0.1|Grande',
    'Escarlata|200|0.5',
    'Camaron,Cabezon|100|0.5|Grande',
    'Arconte|100|0.1',
    'Arconte,Camaron|80|1|Jefe|e',
    'Manticora,Harzia|100|0.1|Grande',
    'Manticora|60|0.1',
    'Mosca|300|0.1|-|-|caleuche:250',
    'Golem|100|0.1|Grande',
    'Golem,Manticora|100|1|Grande',
    'Golem|100|1|Grande',
    'Camaron|50|1|-|e',
  ],
  'u',
  { Lum: 'uLum', Pla: 'uPla', Jefe: 'uJefe', Grande: 'uGrande' },
  0xc4ecb8,
);

// ---------------------------------------------------------------- 5. Patagonia (Gran capilla)
const pata = nivel(
  {
    Angel: ['tempanito', 5, 4, 140, 1, 1],
    Aprendiz: ['chingue', 5, 5, 140, 1, 1],
    Tetra: ['pinguinoEnemigo', 70, 8, 100, 1, 2.5],
    Tetra2: ['pinguinoEnemigo', 150, 8, 200, 1, 3],
    Succubo: ['zorroEnemigo', 250, 10, 130, 0.5, 2.75],
    Llama: ['guanaco', 150, 8, 120, 1, 3],
    Caballero: ['guanaco', 150, 10, 120, 0, 1.75],
    Cobre: ['tempano', 300, 11, 100, 0, 3],
    Oro: ['guanaco', 300, 15, 140, 0, 2.5],
    Sacerdote: ['zorroEnemigo', 250, 10, 140, 0.5, 2.75],
    Bestia: ['huemulEnemigo', 300, 15, 160, 1, 3],
    Archi: ['tempano', 700, 20, 140, 0, 3],
    Querubin: ['tempano', 300, 11, 100, 0, 3],
    Bello: ['puma', 250, 10, 280, 0.5, 2.75],
    Trono: ['guanaco', 300, 15, 160, 1, 3],
  },
  [
    'Angel|20|1',
    'Angel|30|1|Lum',
    'Angel|40|0.5',
    'Aprendiz,Angel|40|0.25|Jefe',
    'Aprendiz,Angel|25|0.25',
    'Aprendiz,Angel|10|1|Grande',
    'Aprendiz,Angel|30|0.5',
    'Tetra,Angel,Aprendiz|60|0.5|Jefe',
    'Tetra2,Aprendiz|50|1.5',
    'Succubo,Aprendiz|30|0.5|Jefe',
    'Succubo,Aprendiz|20|0.5|Grande',
    'Caballero,Aprendiz|100|0.5|-|e',
    'Llama,Caballero|20|1|Jefe',
    'Llama|200|0.1',
    'Aprendiz,Cobre|150|0.5',
    'Oro,Cobre|50|0.5|Grande',
    'Sacerdote,Bestia|80|0.5',
    'Bestia,Sacerdote|40|0.1',
    'Bestia,Sacerdote,Aprendiz|80|0.5|Grande',
    'Bestia|80|0.5',
    'Archi,Bestia,Aprendiz|100|0.1|Grande|e',
    'Querubin|60|0.02',
    'Querubin|200|0.1|Jefe',
    'Bello|200|0.1|Jefe',
    'Trono|200|0.1|Jefe',
    'Querubin,Bello,Trono|100|0.1|-|-|caiCai:250',
    'Querubin|250|0.1',
    'Archi|150|0.1|Jefe',
    'Archi,Bestia|10|0.1|Grande',
    'Aprendiz|40|0.1',
  ],
  'p',
  { Lum: 'pLum', Pla: 'pPla', Jefe: 'pJefe', Grande: 'pGrande' },
  0xd0f0ff,
);

const jefesN = [
  ...jefes('s', 'paloma', 0xc4d8ff, 'jefeBus', 'jefeBus'),
  ...jefes('v', 'gaviota', 0xffd9a8, 'toro', 'jefeLobo'),
  enemy('vColosal', 'jefeLobo', 250, 30, 180, 0, 50, { ...perLevel, scale: 1.3, ...(PELEA.jefeLobo ?? {}) }),
  ...jefes('u', 'chonchon', 0xc4ecb8, 'jefeCamahueto', 'jefeCamahueto'),
  ...jefes('p', 'puma', 0xd0f0ff, 'jefePuma', 'jefeCondor'),
];
const extra = [
  enemy('sEnjambre', 'paloma', 1, 1, 0, 1, 1, swarm),
  enemy('sMuro', 'ananuca', 30, 1, 20, 1, 2, perLevel),
  enemy('vEnjambre', 'gaviota', 1, 1, 0, 1, 1, swarm),
  enemy('vMuro', 'ananuca', 30, 1, 20, 1, 2, perLevel),
  enemy('uEnjambre', 'chonchon', 1, 1, 0, 1, 1, swarm),
  enemy('uMuro', 'ananuca', 30, 1, 20, 1, 2, perLevel),
  enemy('pEnjambre', 'chingue', 1, 1, 0, 1, 1, swarm),
  enemy('pMuro', 'ananuca', 30, 1, 20, 1, 2, perLevel),
];

export const ENEMIGOS_NIVELES: readonly EnemyDef[] = [...sant.enemigos, ...valpo.enemigos, ...sur.enemigos, ...pata.enemigos, ...jefesN, ...extra];

export const NIVELES: readonly NivelDef[] = [
  { n: 1, i18n: 'niveles.1', zoneIndex: 0, desdeKm: 0, hastaKm: 1075, mov: 0.1, oro: 0, req: 0, oleadas: OLEADAS_NORTE, jefe: 'alicanto', enjambre: 'enjambreZancudos', fantasmas: 'enjambreChonchones', muro: 'florDesierto' },
  { n: 2, i18n: 'niveles.2', zoneIndex: 1, desdeKm: 1075, hastaKm: 1600, mov: 0.25, oro: 0, req: 20, oleadas: sant.oleadas, jefe: 'taco', enjambre: 'sEnjambre', fantasmas: 'sEnjambre', muro: 'sMuro' },
  { n: 3, i18n: 'niveles.3', zoneIndex: 1, desdeKm: 1600, hastaKm: 2150, mov: 0.25, oro: 0.2, req: 40, oleadas: valpo.oleadas, jefe: 'vColosal', enjambre: 'vEnjambre', fantasmas: 'vEnjambre', muro: 'vMuro' },
  { n: 4, i18n: 'niveles.4', zoneIndex: 2, desdeKm: 2150, hastaKm: 3225, mov: 0.25, oro: 0.3, req: 60, oleadas: sur.oleadas, jefe: 'caleuche', enjambre: 'uEnjambre', fantasmas: 'uEnjambre', muro: 'uMuro' },
  { n: 5, i18n: 'niveles.5', zoneIndex: 3, desdeKm: 3225, hastaKm: 4300, mov: 0.4, oro: 0.4, req: 80, oleadas: pata.oleadas, jefe: 'caiCai', enjambre: 'pEnjambre', fantasmas: 'pEnjambre', muro: 'pMuro' },
];

export function nivelDef(n: number): NivelDef {
  return NIVELES[Math.max(1, Math.min(NIVELES.length, n)) - 1] as NivelDef;
}

/** How many levels are open: each opens when the previous one has been taken to the required character level. */
export function nivelesAbiertos(best: Readonly<Record<number, number>> | undefined): number {
  let open = 1;
  while (open < NIVELES.length && (best?.[open] ?? 0) >= nivelDef(open + 1).req) open++;
  return open;
}
