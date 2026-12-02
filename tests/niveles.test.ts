import { describe, expect, it } from 'vitest';
import { ENEMIGOS_NIVELES, NIVELES, nivelDef, nivelesAbiertos } from '../src/data/niveles.ts';
import { ENEMIGOS_OLEADA, NIVEL_MINUTOS } from '../src/data/oleadas.ts';
import { ZONAS } from '../src/data/zonas.ts';
import { hasKey } from '../src/i18n/index.ts';

describe('Fase 12.7: los cinco niveles', () => {
  const todos = new Map([...ENEMIGOS_OLEADA, ...ENEMIGOS_NIVELES].map((e) => [e.id, e]));

  it('hay cinco, cada uno con 30 oleadas, una zona y un camino que no se pisa', () => {
    expect(NIVELES).toHaveLength(5);
    for (const n of NIVELES) {
      expect(n.oleadas, `nivel ${n.n}`).toHaveLength(NIVEL_MINUTOS);
      expect(ZONAS[n.zoneIndex], `zona ${n.n}`).toBeDefined();
      expect(hasKey(`${n.i18n}.nombre`)).toBe(true);
      expect(n.hastaKm).toBeGreaterThan(n.desdeKm);
    }
    for (let i = 1; i < NIVELES.length; i++) expect(NIVELES[i]?.desdeKm).toBe(NIVELES[i - 1]?.hastaKm);
  });

  it('todos los enemigos, jefes y eventos de cada oleada existen y tienen nombre', () => {
    for (const n of NIVELES) {
      for (const id of [n.enjambre, n.fantasmas, n.muro]) expect(todos.has(id), id).toBe(true);
      n.oleadas.forEach((o, minute) => {
        for (const id of [...o.enemies, ...(o.bosses ?? []), ...(o.stageBoss ? [] : [])]) {
          expect(todos.has(id), `nivel ${n.n} min ${minute}: ${id}`).toBe(true);
        }
        expect(o.enemies.length, `nivel ${n.n} min ${minute}`).toBeGreaterThan(0);
      });
    }
    for (const e of ENEMIGOS_NIVELES) expect(hasKey(e.nameKey), e.id).toBe(true);
  });

  it('cada nivel se abre llegando al nivel pedido en el anterior', () => {
    expect(nivelesAbiertos(undefined)).toBe(1);
    expect(nivelesAbiertos({ 1: 19 })).toBe(1);
    expect(nivelesAbiertos({ 1: 20 })).toBe(2);
    expect(nivelesAbiertos({ 1: 20, 2: 40, 3: 60 })).toBe(4);
    expect(nivelesAbiertos({ 1: 99, 2: 99, 3: 99, 4: 99 })).toBe(5);
    expect(nivelDef(9).n).toBe(5);
  });

  it('los bonos de cada nivel son los del documento', () => {
    expect(NIVELES.map((n) => n.mov)).toEqual([0.1, 0.25, 0.25, 0.25, 0.4]);
    expect(NIVELES.map((n) => n.oro)).toEqual([0, 0, 0.2, 0.3, 0.4]);
  });
});
