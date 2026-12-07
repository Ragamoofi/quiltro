import { describe, expect, it } from 'vitest';
import { anotar, completar, danoTotal, elegirNombre, leer, limpiarNombre, ordenar } from '../src/meta/ranking.ts';

function memoria() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}

describe('ranking de daño', () => {
  it('guarda solo la mejor partida de cada mapa', () => {
    const store = memoria();
    expect(danoTotal({ guau: 10.4, volantin: 20 })).toBe(30);
    expect(anotar(1, 500, 'quiltro', store)).toBe(true);
    expect(anotar(1, 400, 'quiltro', store)).toBe(false);
    expect(anotar(2, 100, 'quiltro', store)).toBe(true);
    expect(anotar(9, 100, 'quiltro', store)).toBe(false);
    expect(anotar(3, 0, 'quiltro', store)).toBe(false);
    expect(leer(store).mias['1']?.d).toBe(500);
  });

  it('guarda cuánto duró la partida y cuál fue, para que la base la revise', () => {
    const store = memoria();
    anotar(1, 500, 'quiltro', store, 1, { seed: 123456, segundos: 90.2 });
    expect(leer(store).mias['1']).toEqual({ d: 500, c: 'quiltro', t: 1, s: 91, r: 'p2n9c' });
  });

  it('no pierde las marcas de la versión anterior, que no guardaban la duración', () => {
    expect(completar({ d: 500, c: 'quiltro', t: 1 })).toMatchObject({ s: 1, r: 'antes' });
    const grande = completar({ d: 50e6, c: 'quiltro', t: 1 });
    expect(2e6 + (grande.s ?? 0) ** 3 / 4).toBeGreaterThanOrEqual(50e6);
    expect(completar({ d: 9, c: 'quiltro', t: 1, s: 30, r: 'p1' }).s).toBe(30);
  });

  it('ordena por daño, con la mejor de cada jugador', () => {
    const base = [null, { a: { a: 'Ana', d: 10, t: 1 }, b: { a: 'Beto', d: 30, t: 1 } }, { a: { a: 'Ana', d: 50, t: 2 } }];
    expect(ordenar(base, null).map((f) => [f.a, f.d, f.nivel])).toEqual([['Ana', 50, 2], ['Beto', 30, 1]]);
    expect(ordenar(base, 1).map((f) => f.a)).toEqual(['Beto', 'Ana']);
    expect(ordenar(null, null)).toEqual([]);
  });

  it('usa el alias del álbum antes que cualquier otro nombre', () => {
    expect(elegirNombre('Pvblo', 'Otro', 'abc123')).toEqual({ nombre: 'Pvblo', delAlbum: true });
    expect(elegirNombre('', 'Otro', 'abc123')).toEqual({ nombre: 'Otro', delAlbum: false });
    expect(elegirNombre('', '', 'abc123')).toEqual({ nombre: 'Quiltro ABC1', delAlbum: false });
  });

  it('deja nombres que la letra del juego sabe dibujar', () => {
    expect(limpiarNombre('  <Pancho_99>  🐕 ')).toBe('Pancho99');
    expect(limpiarNombre('abcdefghijklmnopqrstu')).toHaveLength(16);
  });
});
