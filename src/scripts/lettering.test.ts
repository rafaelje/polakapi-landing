import { afterEach, describe, expect, it } from 'vitest';
import { emAt, initLettering, wdthFor, WDTH_DEFAULT, WDTH_MAX, WDTH_MIN, type WidthTable } from './lettering';

// "window." in Science Gothic at weight 560: measured em widths at 50, 100 and 200.
const WINDOW: WidthTable = { min: 3.2764, mid: 5.5509, max: 8.5986 };

describe('emAt and wdthFor', () => {
  it('are exact at the three measured stops', () => {
    expect(emAt(WINDOW, WDTH_MIN)).toBeCloseTo(WINDOW.min, 6);
    expect(emAt(WINDOW, WDTH_DEFAULT)).toBeCloseTo(WINDOW.mid, 6);
    expect(emAt(WINDOW, WDTH_MAX)).toBeCloseTo(WINDOW.max, 6);
    expect(wdthFor(WINDOW, WINDOW.mid)).toBeCloseTo(WDTH_DEFAULT, 6);
  });

  it('invert each other on both sides of the default master', () => {
    for (const wdth of [62.5, 87.5, 112.5, 150, 182]) {
      expect(wdthFor(WINDOW, emAt(WINDOW, wdth))).toBeCloseTo(wdth, 6);
    }
  });

  it('clamp to what the width axis can do', () => {
    expect(wdthFor(WINDOW, 1)).toBe(WDTH_MIN);
    expect(wdthFor(WINDOW, 40)).toBe(WDTH_MAX);
    expect(emAt(WINDOW, 10)).toBeCloseTo(WINDOW.min, 6);
    expect(emAt(WINDOW, 900)).toBeCloseTo(WINDOW.max, 6);
  });

  it('fall back to the default width when a face has no width axis', () => {
    expect(wdthFor({ min: 4, mid: 4, max: 4 }, 6)).toBe(WDTH_DEFAULT);
  });
});

describe('initLettering', () => {
  const original = HTMLElement.prototype.getBoundingClientRect;

  afterEach(() => {
    HTMLElement.prototype.getBoundingClientRect = original;
    document.body.innerHTML = '';
  });

  function build(lightWidth: number) {
    document.body.innerHTML = `
      <div data-lettering>
        <span data-light style="padding-left: 10px; padding-right: 10px"><span data-fit style="font-size: 50px">window.</span></span>
      </div>`;
    const light = document.querySelector<HTMLElement>('[data-light]') as HTMLElement;
    const glyphs = document.querySelector<HTMLElement>('[data-fit]') as HTMLElement;
    Object.defineProperty(light, 'clientWidth', { configurable: true, get: () => lightWidth });
    // jsdom has no text layout: a probe is as wide as the table says for its --wdth, at its font size.
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      const wdth = Number(this.style.getPropertyValue('--wdth') || WDTH_DEFAULT);
      const size = Number.parseFloat(this.style.fontSize) || 0;
      return { width: emAt(WINDOW, wdth) * size, height: size } as DOMRect;
    };
    return { light, glyphs };
  }

  it('measures each word once and sets the width axis that fills its light', async () => {
    const { glyphs, light } = build(320);
    const lettering = initLettering();
    await lettering.ready;

    // 320px light, 20px of padding, 50px type: the word has 6em to fill.
    expect(Number(glyphs.style.getPropertyValue('--wdth'))).toBeCloseTo(wdthFor(WINDOW, 6), 1);
    expect(light.querySelectorAll('span')).toHaveLength(1);
    lettering.destroy();
  });

  it('re-fits when a mullion moves and reports how far the light may go', async () => {
    let width = 320;
    const { glyphs, light } = build(width);
    Object.defineProperty(light, 'clientWidth', { configurable: true, get: () => width });
    const lettering = initLettering();
    await lettering.ready;

    width = 220;
    light.dispatchEvent(new CustomEvent('glazing:change', { bubbles: true, detail: { a: light } }));
    expect(Number(glyphs.style.getPropertyValue('--wdth'))).toBeCloseTo(wdthFor(WINDOW, 4), 1);

    const limits = lettering.limitsFor(light);
    expect(limits?.min).toBeCloseTo(WINDOW.min * 50, 3);
    expect(limits?.max).toBeCloseTo(WINDOW.max * 50, 3);
    expect(lettering.limitsFor(document.body)).toBeUndefined();
    lettering.destroy();
  });

  it('leaves the stylesheet’s composition alone when the face cannot be measured', async () => {
    const { glyphs } = build(320);
    HTMLElement.prototype.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect;
    const lettering = initLettering();
    await lettering.ready;

    expect(glyphs.style.getPropertyValue('--wdth')).toBe('');
    lettering.destroy();
  });
});
