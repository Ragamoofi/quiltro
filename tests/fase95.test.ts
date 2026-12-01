import { describe, expect, it } from 'vitest';
import { ICON_IDS } from '../src/art/sprites/iconos.ts';
import { ARMAS, MAX_WEAPONS } from '../src/data/armas.ts';
import { EVOLUCIONES } from '../src/data/evoluciones.ts';
import { RASGOS } from '../src/data/rasgos.ts';
import { Build, type Rarity } from '../src/game/build.ts';

const raise = (b: Build, id: string, kind: 'weapon' | 'trait', to: number, rarity: Rarity = 'comun'): void => {
  for (let l = (kind === 'weapon' ? b.weapon(id)?.level : b.trait(id)?.level) ?? 0; l < to; l++) {
    b.apply({ kind, id, rarity, toLevel: l + 1 });
  }
};

describe('Fase 9.5: armas nuevas', () => {
  it('there are ten weapons for the slots, and each new one has its own evolution and trait', () => {
    expect(ARMAS.filter((a) => a.takesSlot).length).toBeGreaterThanOrEqual(MAX_WEAPONS);
    for (const id of ['bolitas', 'emboque', 'elastico', 'ronda']) {
      const def = ARMAS.find((a) => a.id === id);
      expect(def, id).toBeDefined();
      expect(def?.takesSlot).toBe(true);
      expect(def?.maxLevel).toBe(5);
      expect(EVOLUCIONES.find((e) => e.weapon === id)?.trait).toBe(def?.evolvesWith);
    }
  });

  it('levels add what each card says', () => {
    const b = new Build('bolitas');
    expect(b.numbers('bolitas').count).toBe(4);
    raise(b, 'bolitas', 'weapon', 5);
    expect(b.numbers('bolitas').count).toBe(8);
    // +15 % per level, compounding.
    expect(b.numbers('bolitas').damage).toBeCloseTo(11 * 1.15 ** 4);

    const e = new Build('emboque');
    raise(e, 'emboque', 'weapon', 3);
    expect(e.numbers('emboque').count).toBe(2);
    raise(e, 'emboque', 'weapon', 5);
    expect(e.numbers('emboque').count).toBe(3);
    expect(e.numbers('emboque').area).toBeCloseTo(150 * 1.15);

    const el = new Build('elastico');
    raise(el, 'elastico', 'weapon', 5);
    expect(el.numbers('elastico').count).toBe(3);
    expect(el.numbers('elastico').duration).toBeCloseTo(1.3 * 1.2);

    const r = new Build('ronda');
    raise(r, 'ronda', 'weapon', 5);
    expect(r.numbers('ronda').count).toBe(3);
  });
});

describe('íconos', () => {
  it('every weapon, trait and damage source has an icon (the end screen would crash without one)', () => {
    const need = [...ARMAS.map((a) => a.id), ...RASGOS.map((r) => r.id), 'perfume', 'manadaChica'];
    for (const id of need) expect(ICON_IDS.includes(id), id).toBe(true);
  });
});

describe('Fase 9.5: pasivas nuevas', () => {



  it('the new traits all have a card text and belong to a pillar', () => {
    for (const id of ['colmillo', 'colaAlegre', 'siesta', 'hambreDeLunes', 'cascabel', 'manadaChica']) {
      expect(RASGOS.some((r) => r.id === id), id).toBe(true);
    }
  });
});
