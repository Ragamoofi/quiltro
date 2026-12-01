import { describe, expect, it } from 'vitest';
import { ICON_IDS } from '../src/art/sprites/iconos.ts';
import { ARMAS } from '../src/data/armas.ts';
import { EVOLUCIONES } from '../src/data/evoluciones.ts';
import { RASGOS } from '../src/data/rasgos.ts';
import { Build, type Rarity } from '../src/game/build.ts';
import { hasKey } from '../src/i18n/index.ts';


const raise = (b: Build, id: string, kind: 'weapon' | 'trait', to: number, rarity: Rarity = 'comun'): void => {
  for (let l = (kind === 'weapon' ? b.weapon(id)?.level : b.trait(id)?.level) ?? 0; l < to; l++) {
    b.apply({ kind, id, rarity, toLevel: l + 1 });
  }
};

describe('Fase 11.5: armas y pasivas del barrio', () => {
  it('there are fifteen weapons and twenty traits', () => {
    expect(ARMAS.filter((a) => a.takesSlot)).toHaveLength(15);
    expect(RASGOS).toHaveLength(23);
  });

  it('every new weapon and trait has icon and text, and the weapons an evolution of their own', () => {
    for (const id of ['choripan', 'pandero', 'cacerola', 'boleadora', 'sopaipillaCaliente']) {
      expect(ICON_IDS, id).toContain(id);
      expect(hasKey(`armas.${id}.nombre`), id).toBe(true);
      expect(EVOLUCIONES.some((e) => e.weapon === id), id).toBe(true);
    }
    for (const id of ['mate', 'poncho', 'chasquilla', 'gorroDeLana', 'cucharaDePalo', 'cachana']) {
      expect(ICON_IDS, id).toContain(id);
      expect(hasKey(`rasgos.${id}.nombre`) && hasKey(`rasgos.${id}.carta`), id).toBe(true);
    }
  });

  it('levels give what the cards promise', () => {
    const c = new Build('choripan');
    expect(c.numbers('choripan').count).toBe(1);
    expect(c.numbers('choripan').bounces).toBe(2);
    raise(c, 'choripan', 'weapon', 5);
    expect(c.numbers('choripan').count).toBe(3);
    expect(c.numbers('choripan').bounces).toBe(3);
    const b = new Build('boleadora');
    raise(b, 'boleadora', 'weapon', 5);
    expect(b.numbers('boleadora').count).toBe(3);
    expect(b.numbers('boleadora').duration).toBeCloseTo(3 * 1.25);
  });


});
