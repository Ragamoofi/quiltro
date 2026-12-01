import { describe, expect, it } from 'vitest';
import { MODOS, modoAt, modosAbiertos } from '../src/data/modos.ts';
import { hasKey } from '../src/i18n/index.ts';

describe('Fase 12.9: modos del viaje', () => {
  it('open with Hora punta: 0, 1, 3 and 5 levels', () => {
    expect(modosAbiertos(undefined)).toBe(1);
    expect(modosAbiertos([1])).toBe(2);
    expect(modosAbiertos([1, 2])).toBe(2);
    expect(modosAbiertos([1, 2, 3])).toBe(3);
    expect(modosAbiertos([1, 2, 3, 4, 5])).toBe(4);
  });
  it('each has its texts and an unknown id means normal', () => {
    for (const m of MODOS) for (const k of ['nombre', 'desc']) expect(hasKey(`${m.i18n}.${k}`), m.id).toBe(true);
    expect(modoAt('nada').id).toBe('normal');
    expect(modoAt('infinito').id).toBe('infinito');
  });
});
