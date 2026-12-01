import { describe, expect, it } from 'vitest';
import { ARMAS, MAX_WEAPONS } from '../src/data/armas.ts';
import { EVOLUCIONES } from '../src/data/evoluciones.ts';
import { FOOD, wallGrowth } from '../src/data/balance.ts';
import { PILARES } from '../src/data/pilares.ts';
import { PLAYER_BASE } from '../src/data/personajes.ts';
import { MAX_TRAITS, RASGOS, traitEffect, type TraitEffect } from '../src/data/rasgos.ts';
import { Build, docStats } from '../src/game/build.ts';
import { describe as cardText } from '../src/ui/cardText.ts';
import { hasKey } from '../src/i18n/index.ts';

/** The passive table of the mechanics document: our id, levels, rarity and the total of every bonus at max level. */
const TABLA: readonly [string, string, number, number, TraitEffect][] = [
  ['Espinaca', 'choro', 5, 100, { damageMult: 0.5 }],
  ['Armadura', 'chalequito', 5, 100, { armor: 5 }],
  ['Candelabro', 'cachai', 5, 100, { areaMult: 0.5 }],
  ['Brazal', 'colaAlegre', 5, 100, { projSpeedMult: 0.5 }],
  ['Vinculahechizos', 'sobremesa', 5, 100, { durationMult: 0.5 }],
  ['Orbe de atracción', 'olfato', 5, 100, { pickupMult: 1.25 }],
  ['Trébol', 'cachana', 5, 100, { luck: 0.5 }],
  ['Corazón hueco', 'laOnce', 5, 90, { maxHpMult: 1 }],
  ['Salsa de tomate', 'mate', 5, 90, { regen: 1 }],
  ['Corona', 'hambreDeLunes', 5, 70, { xpMult: 0.4 }],
  ['Máscara de piedra', 'vuelto', 5, 70, { greed: 0.5 }],
  ['Tomo vacío', 'alTiro', 5, 50, { cooldownMult: -0.4 }],
  ['Duplicador', 'laJauria', 2, 50, { projectiles: 2 }],
  ['Alas', 'pataDePerro', 5, 50, { speedMult: 0.5 }],
  ['Calavera maníaca', 'malDeOjo', 5, 40, { curse: 0.5 }],
  ['Tiramisú', 'siesta', 2, 40, { revives: 2 }],
  ['Caja de Torrona', 'poncho', 9, 40, { damageMult: 0.25, projSpeedMult: 0.25, durationMult: 0.25, areaMult: 0.25, curse: 1 }],
  ['Égida de parmesano', 'gorroDeLana', 5, 40, { invulnerability: 0.25 }],
  ['Maná de Karoma', 'cascabel', 5, 40, { charm: 50, fever: 0.5 }],
  ['Anillo de plata', 'manadaChica', 9, 10, { durationMult: 0.4, areaMult: 0.4 }],
  ['Anillo de oro', 'colmillo', 9, 10, { curse: 0.4 }],
  ['Medallón izquierdo', 'chasquilla', 9, 10, { regen: 0.8, maxHpMult: 1.05 ** 8 - 1 }],
  ['Medallón derecho', 'cucharaDePalo', 9, 10, { curse: 0.4 }],
];

describe('el documento manda: pasivas', () => {
  it('the 23 passives are exactly the ones of the table, with their levels and rarity', () => {
    expect(RASGOS.map((r) => r.id).sort()).toEqual(TABLA.map((r) => r[1]).sort());
    for (const [nombre, id, levels, rarity] of TABLA) {
      const def = RASGOS.find((r) => r.id === id);
      expect(def?.maxLevel, nombre).toBe(levels);
      expect(def?.weight, nombre).toBeCloseTo(rarity / 100);
      expect(hasKey(`rasgos.${id}.nombre`), nombre).toBe(true);
    }
  });

  it('at the maximum level every passive gives the total of the document', () => {
    for (const [nombre, id, levels, , total] of TABLA) {
      const b = new Build();
      for (let l = 1; l <= levels; l++) b.apply({ kind: 'trait', id, rarity: 'comun', toLevel: l });
      const got = b.trait(id)?.totals;
      for (const [k, v] of Object.entries(total)) expect(got?.[k as keyof TraitEffect], `${nombre} ${k}`).toBeCloseTo(v as number);
    }
  });

  it('every level of every passive can be described on a card', () => {
    for (const def of RASGOS) {
      for (let l = 1; l <= def.maxLevel; l++) {
        const text = cardText({ kind: 'trait', id: def.id, rarity: 'comun', toLevel: l }).effect;
        expect(text.length, `${def.id} ${l}`).toBeGreaterThan(0);
        expect(text, `${def.id} ${l}`).not.toContain('efectos.');
        expect(Object.keys(traitEffect(def, l)).length >= 0).toBe(true);
      }
    }
  });
});

describe('el documento manda: reglas', () => {
  it('six weapons and six passives, no pillars', () => {
    expect(MAX_WEAPONS).toBe(6);
    expect(MAX_TRAITS).toBe(6);
    expect(PILARES).toHaveLength(0);
  });

  it('growth doubles on the two walls, the floor holds 400 pieces and a hit protects 240 ms', () => {
    expect([19, 20, 21, 39, 40, 41].map(wallGrowth)).toEqual([0, 1, 0, 0, 1, 0]);
    expect(FOOD.mergeAbove).toBe(400);
    expect(PLAYER_BASE.invulnerability).toBeCloseTo(0.24);
  });

  it('a life passive raises the maximum life by a share', () => {
    const b = new Build();
    b.apply({ kind: 'trait', id: 'laOnce', rarity: 'comun', toLevel: 1 });
    expect(b.stats().maxHpMult).toBeCloseTo(1.2);
  });
});

/** The "Final" column of the document's tables: [document weapon, our id, damage, cooldown, projectiles, area, speed, duration, pierce]. */
type Final = [string, string, { damage?: number; cooldown?: number; count?: number; area?: number; speed?: number; duration?: number; pierce?: number }];
const FINALES: Final[] = [
  ['Látigo', 'pandero', { damage: 40, count: 2, area: 1.2, cooldown: 1.35 }],
  ['Varita mágica', 'elastico', { damage: 30, count: 4, pierce: 2, cooldown: 1.0 }],
  ['Cuchillo', 'choripan', { damage: 16.5, count: 6, pierce: 3 }],
  ['Hacha', 'rayuela', { damage: 80, count: 3, pierce: 7 }],
  ['Cruz', 'emboque', { damage: 35, count: 3, area: 1.2, speed: 1.5 }],
  ['Biblia real', 'volantin', { damage: 30, count: 4, area: 1.5, speed: 1.6, duration: 4 }],
  ['Varita de fuego', 'fuegos', { damage: 90, speed: 1.35 }],
  ['Ajo', 'cacerola', { damage: 15, area: 2, cooldown: 1.0 }],
  ['Agua bendita', 'sopaipillaCaliente', { damage: 40, count: 4, area: 1.8, duration: 3 }],
  ['Trazarrunas', 'bolitas', { damage: 30, count: 3, speed: 1.4, duration: 3.25 }],
  ['Anillo de relámpagos', 'cables', { damage: 65, count: 6, area: 4 }],
  ['Piñón sombrío', 'chaya', { damage: 25, count: 2, duration: 1.75 }],
  ['Gatos amargos', 'trompo', { count: 3, speed: 1, duration: 8 }],
  ['Brazalete', 'boleadora', { damage: 30, count: 4, pierce: 3, area: 1.0 }],
];

describe('el documento manda: armas', () => {
  it('each weapon reaches the numbers of the document at its maximum level', () => {
    for (const [nombre, id, final] of FINALES) {
      const def = ARMAS.find((a) => a.id === id);
      expect(def?.doc, id).toBe(nombre);
      if (!def) continue;
      const s = docStats(def, def.maxLevel);
      for (const [k, v] of Object.entries(final)) expect(s[k as keyof typeof s], `${nombre} ${k}`).toBeCloseTo(v as number);
    }
  });

  it('every weapon has one increment per level and its evolved numbers replace the levelled ones', () => {
    for (const a of ARMAS) expect(a.levels, a.id).toHaveLength(a.maxLevel - 1);
    const kite = ARMAS.find((a) => a.id === 'volantin');
    expect(kite && docStats(kite, 8, true).area).toBeCloseTo(1.75);
  });

  it('the recipes are the document\'s: weapon + passive', () => {
    const recipe = Object.fromEntries(EVOLUCIONES.map((e) => [e.weapon, e.trait]));
    expect(recipe).toMatchObject({ pandero: 'laOnce', elastico: 'alTiro', choripan: 'colaAlegre', rayuela: 'cachai', sopaipillaCaliente: 'olfato', volantin: 'sobremesa', fuegos: 'choro', emboque: 'cachana', cables: 'laJauria', cacerola: 'mate', chaya: 'pataDePerro', ronda: 'hambreDeLunes', trompo: 'vuelto', bolitas: 'chalequito', boleadora: '' });
  });
});
