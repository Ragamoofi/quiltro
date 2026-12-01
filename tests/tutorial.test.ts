import { describe, expect, it, vi } from 'vitest';
import { Container, Texture } from 'pixi.js';
vi.mock('../src/art/assets.ts', () => ({ anim: () => ({ textures: [Texture.EMPTY] }), frameAt: () => 0 }));
vi.mock('../src/ui/text.ts', () => ({ PixelText: class extends Container {} }));
vi.mock('../src/ui/widgets.ts', () => ({ Button: class extends Container {}, C: () => 0, panel: () => {} }));
import { Tutorial } from '../src/game/tutorial.ts';
import type { RunContext } from '../src/game/context.ts';

function lesson(seen: string[] = [], enabled = true) {
  const markSeen = vi.fn();
  const clearInput = vi.fn();
  const tutorial = new Tutorial({ seen, enabled, touch: false, markSeen, clearInput, spawnRing: vi.fn() });
  const ctx = { time: 0, player: { dead: false }, stats: { food: 0 }, progress: { level: 1 } } as RunContext;
  return { tutorial, ctx, markSeen, clearInput };
}
describe('tutoriales con lectura pausada', () => {
  it('no desaparece con el tiempo ni se guarda como leído antes de confirmar', () => {
    const { tutorial, ctx, markSeen, clearInput } = lesson();
    tutorial.update(0, ctx);
    tutorial.update(600, ctx);
    expect(tutorial.blocking).toBe(true);
    expect(markSeen).not.toHaveBeenCalled();
    tutorial.confirm();
    expect(tutorial.blocking).toBe(false);
    expect(tutorial.root.visible).toBe(false);
    expect(markSeen).toHaveBeenCalledWith('mover');
    expect(clearInput).toHaveBeenCalledTimes(2);
    tutorial.update(0, ctx);
    expect(tutorial.blocking).toBe(false);
  });
  it('respeta consejos desactivados y leídos', () => {
    const disabled = lesson([], false);
    disabled.tutorial.show('rutas');
    expect(disabled.tutorial.blocking).toBe(false);
    const read = lesson(['mover']);
    read.tutorial.update(0, read.ctx);
    expect(read.tutorial.blocking).toBe(false);
  });
  it('explica cartas y conserva la pausa al cambiar el tamaño', () => {
    const { tutorial, markSeen } = lesson();
    tutorial.cardsShown();
    tutorial.resize(320, 240);
    expect(tutorial.blocking).toBe(true);
    expect(markSeen).not.toHaveBeenCalled();
    tutorial.confirm();
    expect(markSeen).toHaveBeenCalledWith('cartas');
  });
});
