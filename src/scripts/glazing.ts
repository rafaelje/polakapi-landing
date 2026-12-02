/**
 * Glazing: mullions that move.
 *
 * A mullion ships as an inert gap (`[data-mullion]`). This module upgrades it to a focusable
 * separator between the two lights (`[data-light]`) on either side of it. Lights share their
 * row or column through `flex: var(--f) 1 0%`, so moving a mullion only rewrites `--f` on its
 * two neighbours; nothing else in the frame moves.
 */

export type Axis = 'x' | 'y';

export interface Limits {
  min: number;
  max: number;
}

export interface GlazingOptions {
  /** Smallest and largest content size, in pixels, a light may take along an axis. */
  limitsFor?: (light: HTMLElement, axis: Axis) => Limits | undefined;
  /** Skip the eased reset and settle animations. */
  reducedMotion?: boolean;
}

export const CHANGE_EVENT = 'glazing:change';

const STEP = 16;
const BIG_STEP = 48;
const DEFAULT_LIMITS: Limits = { min: 48, max: Number.POSITIVE_INFINITY };

/** Split a pair of sizes at a new position, keeping their sum and honouring both limits. */
export function movePair(a: number, b: number, delta: number, limitsA: Limits, limitsB: Limits): [number, number] {
  const total = a + b;
  const low = Math.max(limitsA.min, total - limitsB.max);
  const high = Math.min(limitsA.max, total - limitsB.min);
  if (low > high) {
    return [a, b];
  }
  const next = Math.min(high, Math.max(low, a + delta));
  return [next, total - next];
}

export type KeyIntent = number | 'min' | 'max' | 'reset' | null;

/** What a key press on a mullion asks for: a pixel delta, an end stop, a reset, or nothing. */
export function keyIntent(key: string, axis: Axis, shift: boolean): KeyIntent {
  const step = shift ? BIG_STEP : STEP;
  if (axis === 'x' && key === 'ArrowLeft') return -step;
  if (axis === 'x' && key === 'ArrowRight') return step;
  if (axis === 'y' && key === 'ArrowUp') return -step;
  if (axis === 'y' && key === 'ArrowDown') return step;
  if (key === 'Home') return 'min';
  if (key === 'End') return 'max';
  if (key === 'Enter') return 'reset';
  return null;
}

/** Exponential ease-out, the one curve the window uses. */
export function easeOut(t: number): number {
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
}

function px(value: string): number {
  return Number.parseFloat(value) || 0;
}

function contentSize(el: HTMLElement, axis: Axis): number {
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  return axis === 'x'
    ? rect.width - px(style.paddingLeft) - px(style.paddingRight) - px(style.borderLeftWidth) - px(style.borderRightWidth)
    : rect.height - px(style.paddingTop) - px(style.paddingBottom) - px(style.borderTopWidth) - px(style.borderBottomWidth);
}

function grow(el: HTMLElement): number {
  return px(getComputedStyle(el).flexGrow) || 1;
}

function neighbour(mullion: Element, side: 'previous' | 'next'): HTMLElement | null {
  const sibling = side === 'previous' ? mullion.previousElementSibling : mullion.nextElementSibling;
  if (!(sibling instanceof HTMLElement)) return null;
  if (sibling.matches('[data-light]')) return sibling;
  const inner = sibling.querySelectorAll<HTMLElement>('[data-light]');
  if (inner.length === 0) return null;
  return side === 'previous' ? inner[inner.length - 1] : inner[0];
}

/** Clear every moved mullion inside a container, returning its lights to the stylesheet's layout. */
export function resetLights(container: ParentNode): void {
  for (const light of container.querySelectorAll<HTMLElement>('[data-light]')) {
    light.style.removeProperty('--f');
  }
}

interface Pair {
  mullion: HTMLElement;
  axis: Axis;
  a: HTMLElement;
  b: HTMLElement;
}

export interface GlazingController {
  /** Recompute the values each separator reports to assistive technology. */
  refresh(): void;
  /** The opening move: each mullion in a container slides a little way out and settles back. */
  settle(container: ParentNode): void;
  destroy(): void;
}

export function initGlazing(root: ParentNode = document, options: GlazingOptions = {}): GlazingController {
  const pairs: Pair[] = [];
  const cleanups: Array<() => void> = [];
  const frames = new Map<HTMLElement, number>();
  const view = root instanceof Document ? root.defaultView : root.ownerDocument?.defaultView;
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);
  const reducedMotion =
    options.reducedMotion ?? view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const limits = (light: HTMLElement, axis: Axis): Limits => options.limitsFor?.(light, axis) ?? DEFAULT_LIMITS;

  const sizes = (pair: Pair): [number, number] => [contentSize(pair.a, pair.axis), contentSize(pair.b, pair.axis)];

  const report = (pair: Pair): void => {
    const [a, b] = sizes(pair);
    const total = a + b;
    if (total <= 0) return;
    const [low] = movePair(a, b, Number.NEGATIVE_INFINITY, limits(pair.a, pair.axis), limits(pair.b, pair.axis));
    const [high] = movePair(a, b, Number.POSITIVE_INFINITY, limits(pair.a, pair.axis), limits(pair.b, pair.axis));
    pair.mullion.setAttribute('aria-valuemin', String(Math.round((100 * low) / total)));
    pair.mullion.setAttribute('aria-valuemax', String(Math.round((100 * high) / total)));
    pair.mullion.setAttribute('aria-valuenow', String(Math.round((100 * a) / total)));
  };

  const sharedPairs = (pair: Pair): Pair[] =>
    pairs.filter((other) => other.a === pair.a || other.a === pair.b || other.b === pair.a || other.b === pair.b);

  const reportShared = (pair: Pair): void => {
    for (const other of sharedPairs(pair)) report(other);
  };

  const apply = (pair: Pair, a: number, b: number): void => {
    const total = grow(pair.a) + grow(pair.b);
    const share = a + b > 0 ? a / (a + b) : 0.5;
    pair.a.style.setProperty('--f', (total * share).toFixed(4));
    pair.b.style.setProperty('--f', (total * (1 - share)).toFixed(4));
    reportShared(pair);
    pair.mullion.dispatchEvent(new CustomEvent(CHANGE_EVENT, { bubbles: true, detail: { a: pair.a, b: pair.b } }));
  };

  const moveBy = (pair: Pair, from: [number, number], delta: number): void => {
    const [a, b] = movePair(from[0], from[1], delta, limits(pair.a, pair.axis), limits(pair.b, pair.axis));
    apply(pair, a, b);
  };

  const cancelFrame = (pair: Pair): void => {
    const frame = frames.get(pair.mullion);
    if (frame !== undefined) {
      view?.cancelAnimationFrame(frame);
      frames.delete(pair.mullion);
    }
  };

  const cancelSharedFrames = (pair: Pair): void => {
    for (const other of sharedPairs(pair)) cancelFrame(other);
  };

  /** Put a pair back under the stylesheet's control and tell listeners. */
  const release = (pair: Pair): void => {
    pair.a.style.removeProperty('--f');
    pair.b.style.removeProperty('--f');
    reportShared(pair);
    pair.mullion.dispatchEvent(new CustomEvent(CHANGE_EVENT, { bubbles: true, detail: { a: pair.a, b: pair.b } }));
  };

  /**
   * Ease a pair from one split to another. Each frame goes through `apply`, so lettering
   * follows. With `toRest`, the pair is handed back to the stylesheet when it arrives.
   */
  const glide = (
    pair: Pair,
    fromA: number,
    toA: number,
    total: number,
    duration: number,
    { delay = 0, toRest = false, then }: { delay?: number; toRest?: boolean; then?: () => void } = {},
  ): void => {
    cancelFrame(pair);
    const finish = (): void => {
      if (toRest) release(pair);
      else apply(pair, toA, total - toA);
      then?.();
    };
    if (reducedMotion || !view?.requestAnimationFrame || duration <= 0) {
      finish();
      return;
    }
    let start: number | undefined;
    const tick = (now: number): void => {
      start ??= now + delay;
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1) {
        frames.delete(pair.mullion);
        finish();
        return;
      }
      const a = fromA + (toA - fromA) * easeOut(t);
      apply(pair, a, total - a);
      frames.set(pair.mullion, view.requestAnimationFrame(tick));
    };
    frames.set(pair.mullion, view.requestAnimationFrame(tick));
  };

  /** Where the stylesheet alone would put this mullion. */
  const restingSplit = (pair: Pair): [number, number] => {
    const held = [pair.a.style.getPropertyValue('--f'), pair.b.style.getPropertyValue('--f')];
    pair.a.style.removeProperty('--f');
    pair.b.style.removeProperty('--f');
    const rest = sizes(pair);
    if (held[0]) pair.a.style.setProperty('--f', held[0]);
    if (held[1]) pair.b.style.setProperty('--f', held[1]);
    return rest;
  };

  const reset = (pair: Pair): void => {
    cancelSharedFrames(pair);
    const [a, b] = sizes(pair);
    const [restA] = restingSplit(pair);
    glide(pair, a, restA, a + b, 320, { toRest: true });
  };

  for (const mullion of root.querySelectorAll<HTMLElement>('[data-mullion]')) {
    const a = neighbour(mullion, 'previous');
    const b = neighbour(mullion, 'next');
    if (!a || !b) continue;

    const axis: Axis = mullion.dataset.orientation === 'horizontal' ? 'y' : 'x';
    const pair: Pair = { mullion, axis, a, b };
    pairs.push(pair);

    mullion.setAttribute('role', 'separator');
    mullion.setAttribute('aria-orientation', axis === 'x' ? 'vertical' : 'horizontal');
    mullion.setAttribute('aria-label', mullion.dataset.label ?? 'Resize');
    mullion.tabIndex = 0;
    report(pair);

    let drag: { pointer: number; origin: number; from: [number, number] } | null = null;

    const endDrag = (): void => {
      if (!drag) return;
      drag = null;
      mullion.classList.remove('is-dragging');
      delete doc.documentElement.dataset.dragging;
    };

    const onPointerDown = (event: PointerEvent): void => {
      if (event.button !== 0) return;
      event.preventDefault();
      cancelSharedFrames(pair);
      drag = { pointer: event.pointerId, origin: axis === 'x' ? event.clientX : event.clientY, from: sizes(pair) };
      mullion.setPointerCapture?.(event.pointerId);
      mullion.classList.add('is-dragging');
      doc.documentElement.dataset.dragging = axis === 'x' ? 'col' : 'row';
    };

    const onPointerMove = (event: PointerEvent): void => {
      if (!drag || event.pointerId !== drag.pointer) return;
      moveBy(pair, drag.from, (axis === 'x' ? event.clientX : event.clientY) - drag.origin);
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      const intent = keyIntent(event.key, axis, event.shiftKey);
      if (intent === null) return;
      event.preventDefault();
      cancelSharedFrames(pair);
      if (intent === 'reset') {
        reset(pair);
      } else if (intent === 'min') {
        moveBy(pair, sizes(pair), Number.NEGATIVE_INFINITY);
      } else if (intent === 'max') {
        moveBy(pair, sizes(pair), Number.POSITIVE_INFINITY);
      } else {
        moveBy(pair, sizes(pair), intent);
      }
    };

    const onDoubleClick = (): void => reset(pair);

    mullion.addEventListener('pointerdown', onPointerDown);
    mullion.addEventListener('pointermove', onPointerMove);
    mullion.addEventListener('pointerup', endDrag);
    mullion.addEventListener('pointercancel', endDrag);
    mullion.addEventListener('lostpointercapture', endDrag);
    mullion.addEventListener('keydown', onKeyDown);
    mullion.addEventListener('dblclick', onDoubleClick);

    cleanups.push(() => {
      endDrag();
      cancelFrame(pair);
      mullion.removeEventListener('pointerdown', onPointerDown);
      mullion.removeEventListener('pointermove', onPointerMove);
      mullion.removeEventListener('pointerup', endDrag);
      mullion.removeEventListener('pointercancel', endDrag);
      mullion.removeEventListener('lostpointercapture', endDrag);
      mullion.removeEventListener('keydown', onKeyDown);
      mullion.removeEventListener('dblclick', onDoubleClick);
      mullion.removeAttribute('role');
      mullion.removeAttribute('tabindex');
    });
  }

  return {
    refresh(): void {
      for (const pair of pairs) report(pair);
    },
    settle(container: ParentNode): void {
      if (reducedMotion) return;
      const moving = new Set<HTMLElement>();
      let order = 0;
      for (const pair of pairs) {
        if (!(container as Node).contains(pair.mullion) || pair.mullion.offsetParent === null) continue;
        // Two mullions that share a light would fight over it, so each light moves once.
        if (moving.has(pair.a) || moving.has(pair.b)) continue;
        moving.add(pair.a);
        moving.add(pair.b);
        const [a, b] = sizes(pair);
        const total = a + b;
        const sign = order % 2 === 0 ? 1 : -1;
        const [away] = movePair(a, b, sign * total * 0.06, limits(pair.a, pair.axis), limits(pair.b, pair.axis));
        // Out and back, both eased: the mullion shows that it moves and returns to the composition.
        glide(pair, a, away, total, 460, {
          delay: 160 + order * 90,
          then: () => glide(pair, away, a, total, 760, { toRest: true }),
        });
        order += 1;
      }
    },
    destroy(): void {
      for (const cleanup of cleanups) cleanup();
      cleanups.length = 0;
      pairs.length = 0;
    },
  };
}
