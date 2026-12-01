import { describe, expect, it } from 'vitest';
import { RASGOS } from '../src/data/rasgos.ts';
import { PILARES } from '../src/data/pilares.ts';
import { ICON_IDS } from '../src/art/sprites/iconos.ts';
import { Rng } from '../src/core/rng.ts';
import { Build, fourthCardChance, MAX_CONSERVATION, MAX_DISARM, ownCardChance } from '../src/game/build.ts';
import { hasKey } from '../src/i18n/index.ts';

const NUEVAS = ['vuelto', 'malDeOjo', 'sobremesa'];

const take = (b: Build, id: string, levels = 1): void => {
  for (let i = 0; i < levels; i++) b.apply({ kind: 'trait', id, rarity: 'comun', toLevel: (b.trait(id)?.level ?? 0) + 1 });
};

describe('estadísticas de la Fase 12.1', () => {
  it('the new passives exist, belong to a pillar and have name, card and icon', () => {
    for (const id of NUEVAS) {
      expect(RASGOS.some((r) => r.id === id), id).toBe(true);
      expect(PILARES.some((p) => p.traits.includes(id)), id).toBe(true);
      expect(hasKey(`rasgos.${id}.nombre`) && hasKey(`rasgos.${id}.carta`), id).toBe(true);
      expect(ICON_IDS, id).toContain(id);
    }
  });

  it('luck: no fourth card at 100 %, half the time at 200 %', () => {
    expect(fourthCardChance(1)).toBe(0);
    expect(fourthCardChance(1.25)).toBeCloseTo(0.2);
    expect(fourthCardChance(2)).toBeCloseTo(0.5);
  });

  it('luck: own cards come more often on even levels and with more luck', () => {
    expect(ownCardChance(1, 3)).toBeCloseTo(0.3);
    expect(ownCardChance(1, 4)).toBeCloseTo(0.6);
    expect(ownCardChance(1.5, 3)).toBeCloseTo(0.633, 2);
    expect(ownCardChance(2, 4)).toBe(1);
  });

  it('with luck at 200 % and an even level, an owned card is always among the offers', () => {
    const b = new Build('volantin');
    b.luck = 20;
    const rng = new Rng(5);
    for (let i = 0; i < 60; i++) {
      const offers = b.offers(rng, 3, 4);
      expect(offers.some((o) => (o.kind === 'weapon' || o.kind === 'trait') && o.toLevel > 1)).toBe(true);
    }
  });

  it('each passive moves its number, and the caps hold', () => {
    const b = new Build('volantin');
    const before = b.numbers('chaya', b.stats()).duration;
    take(b, 'vuelto', 2);
    take(b, 'malDeOjo');
    take(b, 'sobremesa', 3);
    const s = b.stats();
    expect(s.greed).toBeCloseTo(0.2);
    expect(s.curse).toBeCloseTo(0.1);
    expect(s.durationMult).toBeCloseTo(1.3);
    if (before > 0) expect(b.numbers('chaya', s).duration).toBeCloseTo(before * 1.3);
    expect(s.disarm).toBeLessThanOrEqual(MAX_DISARM);
    expect(s.conservation).toBeLessThanOrEqual(MAX_CONSERVATION);
  });
});
