import { describe, expect, it } from 'vitest';
import { guardarSobre, quedanHoy, readBuzon, sortearSobre, SOBRE_PROB, SOBRE_TOPE } from '../src/meta/album.ts';
import type { Store } from '../src/meta/save.ts';

const fake = (): Store => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};

describe('sobres para el álbum', () => {
  it('un enemigo común nunca da dorado y casi nunca da sobre', () => {
    expect(sortearSobre('comun', 0)).toBe('normal');
    expect(sortearSobre('comun', SOBRE_PROB.comun.normal)).toBeNull();
    expect(sortearSobre('nivel', 0)).toBe('dorado');
    expect(sortearSobre('nivel', 0.2)).toBe('normal');
    expect(sortearSobre('nivel', 0.9)).toBeNull();
  });

  it('respeta el tope diario y el total nunca baja', () => {
    const store = fake();
    const hoy = new Date('2026-12-07T15:00:00Z');
    for (let i = 0; i < 10; i++) guardarSobre('normal', store, hoy);
    for (let i = 0; i < 10; i++) guardarSobre('dorado', store, hoy);
    const box = readBuzon(store, hoy);
    expect(box.normal).toBe(SOBRE_TOPE.normal);
    expect(box.dorado).toBe(SOBRE_TOPE.dorado);
    expect(quedanHoy('normal', 0, store, hoy)).toBe(0);

    const manana = new Date('2026-12-08T15:00:00Z');
    expect(quedanHoy('normal', 1, store, manana)).toBe(SOBRE_TOPE.normal - 1);
    expect(guardarSobre('normal', store, manana)).toBe(true);
    expect(readBuzon(store, manana).normal).toBe(SOBRE_TOPE.normal + 1);
    expect(readBuzon(store, manana).id).toBe(box.id);
  });
});
