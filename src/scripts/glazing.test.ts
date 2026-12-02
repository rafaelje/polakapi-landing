import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHANGE_EVENT, easeOut, initGlazing, keyIntent, movePair, resetLights, type GlazingController } from './glazing';

const FREE = { min: 0, max: Number.POSITIVE_INFINITY };

describe('movePair', () => {
  it('moves the split and keeps the total', () => {
    expect(movePair(300, 100, 40, FREE, FREE)).toEqual([340, 60]);
    expect(movePair(300, 100, -40, FREE, FREE)).toEqual([260, 140]);
  });

  it('stops at the smaller light’s minimum and the larger light’s maximum', () => {
    expect(movePair(300, 100, 500, FREE, { min: 80, max: 400 })).toEqual([320, 80]);
    expect(movePair(300, 100, -500, { min: 120, max: 400 }, FREE)).toEqual([120, 280]);
    expect(movePair(300, 100, 500, { min: 0, max: 330 }, FREE)).toEqual([330, 70]);
    expect(movePair(300, 100, -500, FREE, { min: 0, max: 250 })).toEqual([150, 250]);
  });

  it('leaves the pair alone when the limits cannot both be met', () => {
    expect(movePair(100, 100, 30, { min: 150, max: 400 }, { min: 150, max: 400 })).toEqual([100, 100]);
  });
});

describe('keyIntent', () => {
  it('maps arrow keys to the mullion’s own axis only', () => {
    expect(keyIntent('ArrowRight', 'x', false)).toBe(16);
    expect(keyIntent('ArrowLeft', 'x', true)).toBe(-48);
    expect(keyIntent('ArrowDown', 'y', false)).toBe(16);
    expect(keyIntent('ArrowUp', 'y', false)).toBe(-16);
    expect(keyIntent('ArrowUp', 'x', false)).toBeNull();
    expect(keyIntent('ArrowLeft', 'y', false)).toBeNull();
  });

  it('maps Home, End and Enter to the end stops and a reset', () => {
    expect(keyIntent('Home', 'x', false)).toBe('min');
    expect(keyIntent('End', 'y', false)).toBe('max');
    expect(keyIntent('Enter', 'x', false)).toBe('reset');
    expect(keyIntent('a', 'x', false)).toBeNull();
  });
});

describe('easeOut', () => {
  it('starts at rest, ends exactly on target and decelerates', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.25)).toBeGreaterThan(0.8);
  });
});

describe('initGlazing', () => {
  const ROW_WIDTH = 400;
  let controller: GlazingController | undefined;

  function build() {
    document.body.innerHTML = `
      <div data-glazing>
        <span data-light id="a"></span>
        <span data-mullion data-label="Resize A and B"></span>
        <span data-light id="b"></span>
        <span data-mullion data-label="Orphan"></span>
      </div>`;
    const a = document.getElementById('a') as HTMLElement;
    const b = document.getElementById('b') as HTMLElement;
    const base = new Map([
      [a, 3],
      [b, 1],
    ]);
    // jsdom has no layout: stand in for flexbox by sharing the row in proportion to --f.
    const grow = (light: HTMLElement) => Number(light.style.getPropertyValue('--f') || base.get(light));
    for (const light of [a, b]) {
      light.getBoundingClientRect = () =>
        ({ width: (ROW_WIDTH * grow(light)) / (grow(a) + grow(b)), height: 100 }) as DOMRect;
    }
    const computed = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = computed(element, pseudo);
      if (!base.has(element as HTMLElement)) return style;
      return new Proxy(style, {
        get: (target, property) =>
          property === 'flexGrow' ? String(grow(element as HTMLElement)) : Reflect.get(target, property),
      });
    });
    const [mullion, orphan] = [...document.querySelectorAll<HTMLElement>('[data-mullion]')];
    return { a, b, mullion, orphan, group: document.querySelector('[data-glazing]') as HTMLElement };
  }

  beforeEach(() => {
    controller = undefined;
  });

  afterEach(() => {
    controller?.destroy();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    delete document.documentElement.dataset.dragging;
  });

  it('upgrades a mullion between two lights into a labelled, focusable separator', () => {
    const { mullion, orphan } = build();
    controller = initGlazing(document, { reducedMotion: true });

    expect(mullion).toHaveAttribute('role', 'separator');
    expect(mullion).toHaveAttribute('aria-orientation', 'vertical');
    expect(mullion).toHaveAttribute('aria-label', 'Resize A and B');
    expect(mullion).toHaveAttribute('aria-valuenow', '75');
    expect(mullion.tabIndex).toBe(0);
    expect(orphan).not.toHaveAttribute('role');
  });

  it('moves with the arrow keys, announces the change and reports the new position', () => {
    const { a, b, mullion, group } = build();
    controller = initGlazing(document, { reducedMotion: true });
    const changes: Event[] = [];
    group.addEventListener(CHANGE_EVENT, (event) => changes.push(event));

    fireEvent.keyDown(mullion, { key: 'ArrowRight' });

    expect(Number(a.style.getPropertyValue('--f'))).toBeCloseTo(3.16, 4);
    expect(Number(b.style.getPropertyValue('--f'))).toBeCloseTo(0.84, 4);
    expect(mullion).toHaveAttribute('aria-valuenow', '79');
    expect(changes).toHaveLength(1);
  });

  it('respects the limits it is given and exposes them as the value range', () => {
    const { a, b, mullion } = build();
    controller = initGlazing(document, {
      reducedMotion: true,
      limitsFor: () => ({ min: 80, max: 340 }),
    });

    expect(mullion).toHaveAttribute('aria-valuemin', '20');
    expect(mullion).toHaveAttribute('aria-valuemax', '80');

    fireEvent.keyDown(mullion, { key: 'End' });
    expect(Number(a.style.getPropertyValue('--f'))).toBeCloseTo(3.2, 4);
    expect(Number(b.style.getPropertyValue('--f'))).toBeCloseTo(0.8, 4);

    fireEvent.keyDown(mullion, { key: 'Home' });
    expect(Number(a.style.getPropertyValue('--f'))).toBeCloseTo(0.8, 4);
  });

  it('follows a pointer drag and clears the page-wide drag state on release', () => {
    const { a, mullion } = build();
    controller = initGlazing(document, { reducedMotion: true });

    fireEvent.pointerDown(mullion, { button: 0, clientX: 300 });
    expect(document.documentElement.dataset.dragging).toBe('col');
    expect(mullion).toHaveClass('is-dragging');

    fireEvent.pointerMove(mullion, { clientX: 250 });
    expect(Number(a.style.getPropertyValue('--f'))).toBeCloseTo(2.5, 4);

    fireEvent.pointerUp(mullion);
    expect(document.documentElement.dataset.dragging).toBeUndefined();
    expect(mullion).not.toHaveClass('is-dragging');
  });

  it('returns a pair to the stylesheet on Enter and on resetLights', () => {
    const { a, b, mullion, group } = build();
    controller = initGlazing(document, { reducedMotion: true });

    fireEvent.keyDown(mullion, { key: 'ArrowLeft', shiftKey: true });
    expect(a.style.getPropertyValue('--f')).not.toBe('');
    fireEvent.keyDown(mullion, { key: 'Enter' });
    expect(a.style.getPropertyValue('--f')).toBe('');
    expect(b.style.getPropertyValue('--f')).toBe('');
    expect(mullion).toHaveAttribute('aria-valuenow', '75');

    fireEvent.keyDown(mullion, { key: 'ArrowRight' });
    resetLights(group);
    expect(a.style.getPropertyValue('--f')).toBe('');
  });

  it('gives the mullion back as an inert gap when destroyed', () => {
    const { mullion } = build();
    controller = initGlazing(document, { reducedMotion: true });
    controller.destroy();
    controller = undefined;

    expect(mullion).not.toHaveAttribute('role');
    expect(mullion).not.toHaveAttribute('tabindex');
  });
});
