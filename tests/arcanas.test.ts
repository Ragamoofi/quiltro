import { describe, expect, it } from 'vitest';
import { ARCANA_AT, ARCANAS } from '../src/data/arcanas.ts';
import { PERSONAJES } from '../src/data/personajes.ts';
import { Build } from '../src/game/build.ts';
import { hasKey } from '../src/i18n/index.ts';
import { applyRun, type RunResult } from '../src/meta/progress.ts';
import { defaultSave } from '../src/meta/save.ts';

const trip = (extra: Partial<RunResult> = {}): RunResult => ({ km: 1000, kills: 300, bosses: 1, bossesBeaten: [], zones: [], killsBy: {}, sopaipillas: 0, lucasInRun: 0, victory: false, achievements: [], ...extra });
const take = (b: Build, id: string): void => b.apply({ kind: 'arcana', id, rarity: 'legendaria' });

describe('Fase 12.9: arcanas', () => {
  it('each has its texts and an existing character or level to open it', () => {
    for (const a of ARCANAS) {
      expect(hasKey(`${a.i18n}.nombre`) && hasKey(`${a.i18n}.efecto`), a.id).toBe(true);
      if (a.unlock.kind === 'nivel50') {
        const personaje = a.unlock.personaje;
        expect(PERSONAJES.some((p) => p.id === personaje), a.id).toBe(true);
      }
    }
    expect(ARCANA_AT).toHaveLength(3);
  });

  it('their effects reach the build', () => {
    const b = new Build('pandero');
    const base = b.stats();
    take(b, 'principio');
    expect(b.stats().projectiles).toBe(base.projectiles + 1);
    expect(b.weapon('pandero')?.level).toBe(4);
    take(b, 'tajo');
    expect(b.stats().critChance).toBeCloseTo(base.critChance + 0.2);
    take(b, 'despertar');
    expect(b.stats().revives).toBe(3);
    take(b, 'santuario');
    // One weapon carried: five empty slots → +100 % damage and −40 % cooldown.
    expect(b.stats().damageMult).toBeCloseTo(base.damageMult + 1);
    take(b, 'santuario');
    expect(b.arcanas.filter((a) => a === 'santuario')).toHaveLength(1);
  });

  it('they open with level 50 on their character or past minute 31 on a level', () => {
    const save = defaultSave();
    applyRun(save, trip({ character: 'quiltro', level: 49 }));
    expect(save.arcanas ?? []).toEqual([]);
    applyRun(save, trip({ character: 'quiltro', level: 50 }));
    expect(save.arcanas).toEqual(['principio']);
    applyRun(save, trip({ character: 'puma', level: 70 }));
    applyRun(save, trip({ nivel: 3, seconds: 1900, level: 10 }));
    expect(save.arcanas).toEqual(['principio', 'tajo', 'santuario']);
  });
});
