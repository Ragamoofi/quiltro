import { describe, expect, it } from 'vitest';
import { HUEVO_PRECIO, HUEVOS } from '../src/data/cucha.ts';
import { applyRun, buyHuevo, metaBonus, type RunResult } from '../src/meta/progress.ts';
import { defaultSave } from '../src/meta/save.ts';

const trip = (extra: Partial<RunResult> = {}): RunResult => ({ km: 100, kills: 10, bosses: 0, bossesBeaten: [], zones: [], killsBy: {}, sopaipillas: 0, lucasInRun: 0, victory: false, achievements: [], ...extra });

describe('Fase 12: huevos de oro y niveles que se abren', () => {
  it('a golden egg costs 10.000 and only helps the character it was bought for', () => {
    const s = defaultSave();
    expect(buyHuevo(s, 'quiltro', 0)).toBe(false);
    s.lucas = HUEVO_PRECIO * 3;
    const damage = HUEVOS.findIndex((h) => h.damageMult === 0.01);
    expect(buyHuevo(s, 'quiltro', damage)).toBe(true);
    expect(s.lucas).toBe(HUEVO_PRECIO * 2);
    expect(metaBonus(s, 'quiltro').damageMult).toBeCloseTo(0.01);
    expect(metaBonus(s, 'quiltra').damageMult).toBe(0);
    expect(metaBonus(s).damageMult).toBe(0);
    // Tenths only count as whole projectiles once there are ten of them.
    const proj = HUEVOS.findIndex((h) => h.projectiles === 0.1);
    s.lucas = HUEVO_PRECIO * 20;
    for (let i = 0; i < 9; i++) buyHuevo(s, 'quiltro', proj);
    expect(metaBonus(s, 'quiltro').projectiles).toBe(0);
    buyHuevo(s, 'quiltro', proj);
    expect(metaBonus(s, 'quiltro').projectiles).toBe(1);
  });

  it('reaching the level that opens the next one is announced once', () => {
    const s = defaultSave();
    expect(applyRun(s, trip({ nivel: 1, level: 14 })).newNivel).toBeUndefined();
    expect(applyRun(s, trip({ nivel: 1, level: 15 })).newNivel).toBe(2);
    expect(applyRun(s, trip({ nivel: 1, level: 30 })).newNivel).toBeUndefined();
    expect(applyRun(s, trip({ nivel: 2, level: 30 })).newNivel).toBe(3);
  });
});
