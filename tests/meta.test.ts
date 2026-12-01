import { describe, expect, it } from 'vitest';
import {
  applyRun,
  befriend,
  buy,
  canBuy,
  collectIdle,
  idleEarnings,
  metaBonus,
  nextCost,
  refundLastUpgrade,
  pillarLevels,
  pillarTier,
  type RunResult,
} from '../src/meta/progress.ts';
import { defaultSave, exportCode, importCode, load, migrate, save, type Store } from '../src/meta/save.ts';
import { CUCHA_PILARES, MEJORAS } from '../src/data/cucha.ts';

class MemoryStore implements Store {
  readonly map = new Map<string, string>();
  getItem(k: string): string | null {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, v);
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
}

const run = (over: Partial<RunResult> = {}): RunResult => ({
  km: 1200,
  kills: 600,
  bosses: 1,
  bossesBeaten: ['alicanto'],
  zones: ['norte', 'centro'],
  killsBy: { paloma: 40 },
  sopaipillas: 500,
  lucasInRun: 10,
  victory: false,
  achievements: [],
  ...over,
});

describe('save', () => {
  it('migrates old or partial saves and fills defaults', () => {
    const s = migrate({ lucas: 50 });
    expect(s.version).toBe(5);
    expect(s.lucas).toBe(50);
    expect(s.characters).toContain('quiltro');
    expect(s.totals.runs).toBe(0);
    expect(s.settings.shake).toBe(1);
    expect(migrate(null).lucas).toBe(0);
  });

  it('v1 → v2 adds options; players who already played skip the intro', () => {
    const v1 = { version: 1, lucas: 10, totals: { runs: 3, kills: 0, sopaipillas: 0, palomas: 0, lucasEarned: 0 } };
    const s = migrate(v1);
    expect(s.version).toBe(5);
    expect(s.daily.counted).toBe(false);
    expect(s.introSeen).toBe(true);
    expect(s.settings.holdMode).toBe('mantener');
    expect(migrate({ version: 1, lucas: 0 }).introSeen).toBe(false);
  });

  it('keeps a backup and falls back to it when the main copy is corrupted', () => {
    const store = new MemoryStore();
    const a = defaultSave();
    a.lucas = 10;
    save(a, store);
    a.lucas = 20;
    save(a, store);
    store.setItem('quiltro.save', '{broken');
    expect(load(store).lucas).toBe(10);
  });

  it('exports and imports a text code, rejecting tampered ones', () => {
    const s = defaultSave();
    s.lucas = 1234;
    s.achievements.push('dieciochero');
    const code = exportCode(s);
    expect(importCode(code)?.lucas).toBe(1234);
    expect(importCode(code.replace(/.$/, code.endsWith('A') ? 'B' : 'A'))).toBeNull();
    expect(importCode('hola')).toBeNull();
  });
});

describe('La Cucha', () => {
  it('prices follow the document: initial × (1 + ranks of this one) + 20 × 1,1^(ranks in total)', () => {
    const s = defaultSave();
    const plato = MEJORAS.find((m) => m.id === 'platoLleno');
    if (!plato) throw new Error();
    // Nothing bought yet: just the initial price (200).
    expect(nextCost(s, plato)).toBe(200);
    expect(canBuy(s, 'platoLleno')).toBe(false);
    s.lucas = 100_000;
    expect(buy(s, 'platoLleno')).toBe(true);
    expect(s.lucas).toBe(99_800);
    // Second rank: 200 × 2 + floor(20 × 1,1^1) = 422.
    expect(nextCost(s, plato)).toBe(422);
    expect(metaBonus(s).maxHp).toBe(11);
    for (let i = 0; i < 10; i++) buy(s, 'platoLleno');
    expect(s.upgrades.platoLleno).toBe(3);
    expect(nextCost(s, plato)).toBeNull();
    // The order of purchase changes nothing: a refund gives back what the last rank cost.
    const before = s.lucas;
    const back = refundLastUpgrade(s, plato);
    expect(back).toBe(200 * 3 + Math.floor(20 * 1.1 ** 2));
    expect(s.lucas).toBe(before + back);
  });

  it('each upgrade belongs to a pillar and the document ones are there', () => {
    expect(MEJORAS.every((m) => CUCHA_PILARES.some((p) => p.id === m.pillar))).toBe(true);
    for (const p of CUCHA_PILARES) expect(MEJORAS.some((m) => m.pillar === p.id), p.id).toBe(true);
    // The document has no pillar perks.
    const s = defaultSave();
    s.lucas = 1_000_000;
    for (let i = 0; i < 6; i++) buy(s, 'huesoDeCaracu');
    expect(pillarLevels(s, 'garra')).toBe(5);
    expect(pillarTier(s, 'garra')).toBe(0);
    expect(metaBonus(s).critChance).toBe(0);
  });

  it('the new upgrades reach the bonus', () => {
    const s = defaultSave();
    s.upgrades = { regeneracion: 5, omnipotencia: 5, encanto: 2, fiebre: 1, desarme: 5, volantinExtra: 1, buenaOnda: 3 };
    const m = metaBonus(s);
    expect(m.regen).toBeCloseTo(0.5);
    expect(m.areaMult).toBeCloseTo(0.1);
    expect(m.damageMult).toBeCloseTo(0.1);
    expect(m.charm).toBe(40);
    expect(m.fever).toBeCloseTo(0.05);
    expect(m.disarm).toBeCloseTo(0.15);
    expect(m.projectiles).toBe(1);
    expect(m.luck).toBe(6);
  });

  it('a run pays lucas, first-time zones, achievements and Cuenta RUT', () => {
    const s = defaultSave();
    const r = applyRun(s, run({ achievements: ['laMicroSiParo'] }));
    // (1200/20 + 600/30 + 50) × 2 (LUCAS_SCALE) = 260, + 10 in-run; 2 new zones = 200.
    // Achievements: La micro sí paró (100, earned in the run) + the ones worked out at the end:
    // Rumbo al sur (60, 1.200 km), Capitalino (80) and Se le acabó el oro (100, the trip beat the Alicanto).
    expect(r.runLucas).toBe(270);
    expect(r.zoneBonus).toBe(200);
    expect(r.achievementLucas).toBe(340);
    expect(s.lucas).toBe(810);
    const again = applyRun(s, run({ achievements: ['laMicroSiParo'] }));
    expect(again.zoneBonus).toBe(0);
    // Nothing earned twice; only Mil y una (80) is new, with 1.200 enemies in total.
    expect(again.achievementLucas).toBe(80);
    s.upgrades.cuentaRut = 5;
    // Codicia (formerly Cuenta RUT) now works inside the trip, so the end-of-trip formula stays the same.
    expect(applyRun(s, run()).runLucas).toBe(Math.floor(130 * 2) + 10);
  });

  it('unlocks characters by the conditions of the document', () => {
    const s = defaultSave();
    applyRun(s, run({ weaponLevels: { fuegos: 4 }, healed: 1000 }));
    expect(s.characters).toContain('paloma');
    expect(s.characters).toContain('capibara');
    expect(s.characters).not.toContain('caleuchito');
  });

  it('neighbours: 10 lucas/h, max 8 h, never more than 30 % of a good run', () => {
    const s = defaultSave(0);
    expect(idleEarnings(s, 3 * 3_600_000).lucas).toBe(30);
    expect(idleEarnings(s, 48 * 3_600_000).lucas).toBe(80);
    s.lucas = 10_000;
    for (const id of ['conserje', 'feria', 'tiaOnce']) expect(befriend(s, id)).toBe(true);
    // 40 lucas/h × 8 h = 320, capped at 30 % of a good run (300 → 90).
    expect(idleEarnings(s, 48 * 3_600_000).lucas).toBe(90);
    expect(collectIdle(s, 48 * 3_600_000)).toBe(90);
    expect(idleEarnings(s, 48 * 3_600_000).lucas).toBe(0);
  });
});
