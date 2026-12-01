import { describe, expect, it } from 'vitest';
import { ENEMIGOS_OLEADA, NIVEL_MINUTOS, OLEADAS_NORTE } from '../src/data/oleadas.ts';
import es from '../src/i18n/es-CL.json';

describe('oleadas del Norte (documento de enemigos)', () => {
  const ids = new Set(ENEMIGOS_OLEADA.map((e) => e.id));

  it('hay una oleada por minuto y todos sus enemigos existen y tienen nombre', () => {
    expect(OLEADAS_NORTE).toHaveLength(NIVEL_MINUTOS);
    for (const w of OLEADAS_NORTE) for (const id of [...w.enemies, ...(w.bosses ?? [])]) expect(ids.has(id), id).toBe(true);
    for (const id of ids) expect((es.enemigos as Record<string, unknown>)[id], id).toBeTypeOf('string');
  });

  it('sigue la tabla del documento', () => {
    expect(OLEADAS_NORTE.map((w) => w.min).slice(0, 12)).toEqual([15, 30, 50, 40, 30, 10, 20, 80, 100, 30, 10, 300]);
    expect(OLEADAS_NORTE[25]?.stageBoss?.id).toBe('alicanto');
    const pelada = ENEMIGOS_OLEADA.find((e) => e.id === 'laPelada');
    expect([pelada?.hp, pelada?.damage, pelada?.hpPerLevel]).toEqual([655350, 65535, true]);
  });
});