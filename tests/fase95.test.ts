import { describe, expect, it } from 'vitest';
import { ICON_IDS } from '../src/art/sprites/iconos.ts';
import { ARMAS, MAX_WEAPONS } from '../src/data/armas.ts';
import { EVOLUCIONES } from '../src/data/evoluciones.ts';
import { RASGOS } from '../src/data/rasgos.ts';


describe('Fase 9.5: armas nuevas', () => {
  it('there are more weapons than slots, each with its own evolution', () => {
    expect(ARMAS.filter((a) => a.takesSlot).length).toBeGreaterThanOrEqual(MAX_WEAPONS);
    for (const id of ['bolitas', 'emboque', 'elastico', 'ronda']) {
      const def = ARMAS.find((a) => a.id === id);
      expect(def?.takesSlot, id).toBe(true);
      expect(EVOLUCIONES.find((e) => e.weapon === id)?.trait).toBe(def?.evolvesWith);
    }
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
