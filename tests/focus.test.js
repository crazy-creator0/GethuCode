import { describe, it, expect } from 'vitest';

describe('trapFocus / releaseFocus', () => {
  let trapFocus, releaseFocus;

  beforeAll(async () => {
    const mod = await import('../js/utils/focus.js');
    trapFocus = mod.trapFocus;
    releaseFocus = mod.releaseFocus;
  });

  afterEach(() => {
    releaseFocus();
  });

  function makeContainer() {
    const btn1 = { tagName: 'BUTTON', focus: vi.fn(), hasAttribute: () => false };
    const btn2 = { tagName: 'BUTTON', focus: vi.fn(), hasAttribute: () => false };
    const els = [btn1, btn2];
    return {
      querySelectorAll: () => els,
      querySelector: () => btn1,
      _els: els,
    };
  }

  it('exports trapFocus and releaseFocus as functions', () => {
    expect(typeof trapFocus).toBe('function');
    expect(typeof releaseFocus).toBe('function');
  });

  it('trapFocus registers a keydown listener on document', () => {
    const container = makeContainer();
    const spy = vi.spyOn(document, 'addEventListener');
    trapFocus(container);
    expect(spy).toHaveBeenCalledWith('keydown', expect.any(Function));
    spy.mockRestore();
  });

  it('releaseFocus removes the keydown listener', () => {
    const container = makeContainer();
    trapFocus(container);
    const spy = vi.spyOn(document, 'removeEventListener');
    releaseFocus();
    expect(spy).toHaveBeenCalledWith('keydown', expect.any(Function));
    spy.mockRestore();
  });

  it('releaseFocus is safe when no trap is active', () => {
    expect(() => releaseFocus()).not.toThrow();
  });
});
