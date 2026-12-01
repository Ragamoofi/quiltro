import { describe, expect, it } from 'vitest';
import { HORA_PUNTA_BONOS, PASAJES, pasajeAt, pasajesOpen } from '../src/data/pasajes.ts';
import { hasKey } from '../src/i18n/index.ts';
import { applyRun, type RunResult } from '../src/meta/progress.ts';
import { defaultSave, migrate } from '../src/meta/save.ts';

const trip = (extra: Partial<RunResult> = {}): RunResult => ({
  km: 1000,
  kills: 300,
  bosses: 4,
  bossesBeaten: [],
  zones: [],
  killsBy: {},
  sopaipillas: 0,
  lucasInRun: 0,
  victory: false,
  achievements: [],
  ...extra,
});

describe('Fase 12.9: Hora punta (Híper)', () => {
  it('Hora punta is faster and fuller than the normal trip, and both have their texts', () => {
    expect(PASAJES.map((p) => p.id)).toEqual(['normal', 'horaPunta']);
    const [normal, hora] = PASAJES;
    expect(hora?.speed ?? 0).toBeGreaterThan(normal?.speed ?? 1);
    expect(hora?.spawn ?? 0).toBeGreaterThan(normal?.spawn ?? 1);
    for (const p of PASAJES) for (const k of ['nombre', 'desc']) expect(hasKey(`${p.i18n}.${k}`), p.id).toBe(true);
    expect(pasajeAt(0).id).toBe('normal');
    expect(pasajeAt(99).id).toBe('horaPunta');
    // The document's bonuses for the dog.
    expect(HORA_PUNTA_BONOS).toEqual({ speedMult: 0.7, projSpeedMult: 0.2, greed: 0.5 });
  });

  it('it opens level by level', () => {
    expect(pasajesOpen(undefined, 1)).toBe(1);
    expect(pasajesOpen([1], 1)).toBe(2);
    expect(pasajesOpen([1], 2)).toBe(1);
  });

  it('beating the boss of minute 25 opens Hora punta on that level only; the daily run does not', () => {
    const save = defaultSave();
    expect(applyRun(save, trip({ nivel: 1 })).newPasaje).toBeUndefined();
    expect(applyRun(save, trip({ nivel: 1, hiper: true, daily: true })).newPasaje).toBeUndefined();
    expect(save.hiperNiveles ?? []).toEqual([]);
    expect(applyRun(save, trip({ nivel: 1, hiper: true })).newPasaje).toBe(1);
    expect(save.hiperNiveles).toEqual([1]);
    expect(applyRun(save, trip({ nivel: 1, hiper: true })).newPasaje).toBeUndefined();
    expect(applyRun(save, trip({ nivel: 3, hiper: true })).newPasaje).toBe(1);
    expect(save.hiperNiveles).toEqual([1, 3]);
  });

  it('old saves get the first pasaje as won only if they had beaten the final boss', () => {
    const old = { ...defaultSave(), version: 4, antartica: true } as Record<string, unknown>;
    delete old.pasajesGanados;
    delete old.pasaje;
    expect(migrate(old).pasajesGanados).toBe(1);
    const fresh = { ...defaultSave(), version: 4 } as Record<string, unknown>;
    delete fresh.pasajesGanados;
    delete fresh.pasaje;
    expect(migrate(fresh).pasajesGanados).toBe(0);
    expect(migrate(fresh).pasaje).toBe(0);
  });
});
