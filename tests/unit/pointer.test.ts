import { describe, expect, it, vi } from 'vitest';
import { bindPointer, PointerTracker } from '../../src/input/pointer';

function flick(rateHz: number, pxPerSec: number, ms: number) {
  const t = new PointerTracker();
  const step = 1000 / rateHz;
  let now = 0;
  for (let time = 0; time <= ms; time += step) {
    now = time;
    t.add(time, 500, 500 - (pxPerSec * time) / 1000);
  }
  // The release event reports the same point as the last move.
  t.addRelease(now + 1, 500, 500 - (pxPerSec * now) / 1000);
  return t.velocity(now + 1, 80);
}

describe('release velocity', () => {
  for (const hz of [60, 125, 1000]) {
    it(`keeps the speed of a flick at ${hz} Hz`, () => {
      const v = flick(hz, 3000, 100);
      expect(Math.abs(v.vy)).toBeGreaterThan(3000 * 0.97);
      expect(Math.abs(v.vy)).toBeLessThan(3000 * 1.03);
    });
  }

  it('is zero when the pointer rested before release', () => {
    const t = new PointerTracker();
    t.add(0, 100, 100);
    t.add(10, 200, 100);
    expect(t.velocity(300, 80)).toEqual({ vx: 0, vy: 0 });
  });

  it('produces finite world coordinates when the canvas has zero size (G-15)', () => {
    const listeners: Record<string, (ev: any) => void> = {};
    const canvas = {
      style: {} as CSSStyleDeclaration,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
      addEventListener: (k: string, fn: (ev: any) => void) => { listeners[k] = fn; },
      removeEventListener: vi.fn(),
      setPointerCapture: vi.fn(),
    } as unknown as HTMLCanvasElement;
    vi.stubGlobal('document', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const seen: { x: number; y: number }[] = [];
    const bound = bindPointer(canvas, {
      onMove: () => {},
      onDown: (x, y) => { seen.push({ x, y }); return false; },
      onUp: () => {},
      windowMs: () => 80,
      view: () => ({ width: 1280, height: 720, offsetX: 0, offsetY: 0 }),
    });
    listeners.pointerdown({
      pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1,
      clientX: 100, clientY: 100, timeStamp: 10, preventDefault: () => {},
    });
    expect(seen).toEqual([{ x: 640, y: 360 }]);
    bound.dispose();
    vi.unstubAllGlobals();
  });
});
