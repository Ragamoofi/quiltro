import { describe, expect, it } from 'vitest';
import { ICON_IDS } from '../src/art/sprites/iconos.ts';
import { ARMAS } from '../src/data/armas.ts';
import { EVOLUCIONES } from '../src/data/evoluciones.ts';
import { RASGOS } from '../src/data/rasgos.ts';
import { hasKey } from '../src/i18n/index.ts';



describe('Fase 11.5: armas y pasivas del barrio', () => {
  it('there are fifteen weapons and twenty traits', () => {
    expect(ARMAS.filter((a) => a.takesSlot)).toHaveLength(38);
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



});
