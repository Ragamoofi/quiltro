import { describe, expect, it } from 'vitest';
import { ARMAS } from '../src/data/armas.ts';
import { JEFES } from '../src/data/jefes.ts';
import { PERSONAJES } from '../src/data/personajes.ts';
import { CIUDADES } from '../src/data/zonas.ts';
import { Build } from '../src/game/build.ts';
import { baseMods, defaultLoadout } from '../src/game/loadout.ts';
import { hasKey } from '../src/i18n/index.ts';
import { checkUnlocks } from '../src/meta/progress.ts';
import { defaultSave } from '../src/meta/save.ts';

const build = (id: string): Build => {
  const c = PERSONAJES.find((p) => p.id === id);
  if (!c) throw new Error(id);
  return new Build(c.startingWeapon, baseMods({ ...defaultLoadout(), character: c }));
};

describe('personajes (los del documento)', () => {
  it('hay cuarenta y uno, cada uno con un arma que existe, un nombre y un texto de pasiva', () => {
    expect(PERSONAJES).toHaveLength(41);
    expect(new Set(PERSONAJES.map((p) => p.id)).size).toBe(41);
    // Only the secret Cernícalo shares a weapon (the Rayuela, with the Puma).
    expect(new Set(PERSONAJES.map((p) => p.startingWeapon)).size).toBe(40);
    for (const p of PERSONAJES) {
      expect(ARMAS.find((a) => a.id === p.startingWeapon), p.id).toBeDefined();
      expect(hasKey(p.nameKey), p.id).toBe(true);
      expect(hasKey('personajesPasiva.' + p.id), p.id).toBe(true);
    }
  });

  it('cada condición de desbloqueo apunta a algo que existe', () => {
    for (const p of PERSONAJES) {
      const u = p.unlock;
      if (u.kind === 'llegarA') expect(CIUDADES.some((c) => c.id === u.ciudad), p.id).toBe(true);
      if (u.kind === 'vencer') expect(JEFES.some((j) => j.id === u.jefe), p.id).toBe(true);
      if (u.kind === 'arma' || u.kind === 'evolucion') expect(ARMAS.some((a) => a.id === u.arma), p.id).toBe(true);
    }
  });

  it('se desbloquean con las condiciones del documento', () => {
    const s = defaultSave();
    expect(checkUnlocks(s).sort()).toEqual(['monito', 'quiltra', 'zorro']);
    s.bestiary.weaponBest = { fuegos: 4, cables: 3, cacerola: 7, ronda: 6 };
    expect(checkUnlocks(s).sort()).toEqual(['loboMarino', 'paloma']);
    s.totals.healed = 1000;
    s.bestRunLucas = 5000;
    s.totals.curse20 = 1;
    s.totals.kills = 100000;
    expect(checkUnlocks(s).sort()).toEqual(['capibara', 'carpintero', 'chinchilla', 'gato', 'guanaco', 'huemul', 'puma', 'trauco', 'tucan']);
    s.levelsWon = [1, 2, 3, 5];
    s.bestiary.evolutions.push('tresMarias');
    expect(checkUnlocks(s).sort()).toEqual(['chilla', 'condor', 'flamenco', 'jaguar', 'lechuza', 'llama', 'pinguino', 'pudu', 'quique']);
  });

  it('las pasivas del documento llegan a la partida', () => {
    // Antonio (Quiltro): 120 de vida, +1 armadura, +10 % de daño cada 10 niveles hasta +50 %.
    const q = build('quiltro');
    expect(q.stats().maxHp).toBe(20);
    expect(q.stats().armor).toBe(1);
    expect(q.stats().damageMult).toBeCloseTo(1);
    q.level = 25;
    expect(q.stats().damageMult).toBeCloseTo(1.2);
    q.level = 99;
    expect(q.stats().damageMult).toBeCloseTo(1.5);
    // Imelda: +10 % de experiencia cada 5 niveles, hasta +30 %.
    const i = build('quiltra');
    i.level = 12;
    expect(i.stats().xpMult).toBeCloseTo(1.2);
    i.level = 80;
    expect(i.stats().xpMult).toBeCloseTo(1.3);
    // Gennaro: un proyectil más. Arca: +10 % de poder. Caleuchito: 60 % menos de espera (el documento daba 90 % y ganaba siempre).
    expect(build('zorro').stats().projectiles).toBe(1);
    expect(build('paloma').stats().damageMult).toBeCloseTo(1.1);
    expect(build('caleuchito').stats().cooldownMult).toBeCloseTo(0.4);
    // Dommario: +40 % de proyectil y duración, 40 % más lento. Christine: menos vida, espera y poder.
    const d = build('huemul').stats();
    expect(d.projSpeedMult).toBeCloseTo(1.4);
    expect(d.durationMult).toBeCloseTo(1.4);
    // 0,6 del personaje + 0,1 del nivel 1 (Norte Grande).
    expect(d.speedMult).toBeCloseTo(0.7);
    const c = build('vizcacha').stats();
    expect(c.cooldownMult).toBeCloseTo(0.75);
    expect(c.damageMult).toBeCloseTo(0.65);
    // Sor Clerici: regeneración. Gallo Valletto: menos lucas.
    expect(build('capibara').stats().regen).toBeCloseTo(0.5);
    expect(build('flamenco').stats().greed).toBeCloseTo(-0.5);
  });
});

