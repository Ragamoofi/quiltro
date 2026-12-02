import { describe, expect, it } from 'vitest';
import { DURACIONES, segundoDoc, segundoReal } from '../src/data/oleadas.ts';

describe('Fase 12: el reloj del documento en viajes cortos', () => {
  it('maps the whole trip onto the 30 document minutes and back', () => {
    for (const dur of DURACIONES) {
      expect(segundoDoc(0, dur)).toBeCloseTo(0);
      expect(segundoDoc(dur * 60, dur)).toBeCloseTo(1800);
      for (const real of [10, 90, 200, 400, dur * 30, dur * 60 - 1]) {
        expect(segundoReal(segundoDoc(real, dur), dur)).toBeCloseTo(real);
      }
      // Always forward, never backwards.
      let last = -1;
      for (let r = 0; r <= dur * 60; r += 7) {
        const d = segundoDoc(r, dur);
        expect(d).toBeGreaterThanOrEqual(last);
        last = d;
      }
    }
  });

  it('the opening is not rushed: the first six document minutes last longer than the rest', () => {
    const rampa = segundoReal(360, 15);
    expect(rampa).toBeGreaterThan(360 / 2);
    // 30 minutes are the document's own pace.
    expect(segundoReal(360, 30)).toBeCloseTo(360);
  });
});
