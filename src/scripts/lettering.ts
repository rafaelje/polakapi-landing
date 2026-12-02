/**
 * Lettering: capitals that fill their light.
 *
 * Each word (`[data-fit]`) sits in a light (`[data-light]`) inside a `[data-lettering]` row.
 * The stylesheet gives every word a starting width-axis value, so the row is composed without
 * script. This module measures each word once, then keeps its width axis matched to the
 * light's real width, including while a mullion is being dragged.
 */

import type { Limits } from './glazing';

export const WDTH_MIN = 50;
export const WDTH_DEFAULT = 100;
export const WDTH_MAX = 200;

/** A word's width in em at the narrow end, the default and the wide end of the width axis. */
export interface WidthTable {
  min: number;
  mid: number;
  max: number;
}

/** The word's width in em at a width-axis value. Linear on each side of the default master. */
export function emAt(table: WidthTable, wdth: number): number {
  const clamped = Math.min(WDTH_MAX, Math.max(WDTH_MIN, wdth));
  if (clamped <= WDTH_DEFAULT) {
    return table.min + ((table.mid - table.min) * (clamped - WDTH_MIN)) / (WDTH_DEFAULT - WDTH_MIN);
  }
  return table.mid + ((table.max - table.mid) * (clamped - WDTH_DEFAULT)) / (WDTH_MAX - WDTH_DEFAULT);
}

/** The width-axis value at which the word is `em` wide, clamped to what the axis can do. */
export function wdthFor(table: WidthTable, em: number): number {
  if (!(table.max > table.min)) return WDTH_DEFAULT;
  if (em <= table.min) return WDTH_MIN;
  if (em >= table.max) return WDTH_MAX;
  if (em <= table.mid) {
    return WDTH_MIN + ((em - table.min) * (WDTH_DEFAULT - WDTH_MIN)) / (table.mid - table.min);
  }
  return WDTH_DEFAULT + ((em - table.mid) * (WDTH_MAX - WDTH_DEFAULT)) / (table.max - table.mid);
}

interface FittedWord {
  light: HTMLElement;
  glyphs: HTMLElement;
  table: WidthTable | null;
}

export interface LetteringController {
  /** Re-match every word to its light. */
  refit(): void;
  /** How narrow and how wide a lettered light's content may get before its word stops fitting. */
  limitsFor(light: HTMLElement): Limits | undefined;
  /** Resolves once the words have been measured in the real font. */
  ready: Promise<void>;
  destroy(): void;
}

function px(value: string): number {
  return Number.parseFloat(value) || 0;
}

function measure(words: FittedWord[]): void {
  const probes = words.map((word) => {
    const stops = [WDTH_MIN, WDTH_DEFAULT, WDTH_MAX].map((wdth) => {
      const probe = word.glyphs.cloneNode(true) as HTMLElement;
      probe.removeAttribute('data-fit');
      probe.style.position = 'absolute';
      probe.style.visibility = 'hidden';
      probe.style.pointerEvents = 'none';
      probe.style.fontSize = '100px';
      probe.style.setProperty('--wdth', String(wdth));
      word.light.append(probe);
      return probe;
    });
    return { word, stops };
  });

  for (const { word, stops } of probes) {
    const [min, mid, max] = stops.map((probe) => probe.getBoundingClientRect().width / 100);
    word.table = max > min && min > 0 ? { min, mid, max } : null;
  }

  for (const { stops } of probes) {
    for (const probe of stops) probe.remove();
  }
}

export function initLettering(root: ParentNode = document): LetteringController {
  const rows = [...root.querySelectorAll<HTMLElement>('[data-lettering]')];
  const words: FittedWord[] = [];
  const byLight = new Map<HTMLElement, FittedWord>();

  for (const row of rows) {
    for (const glyphs of row.querySelectorAll<HTMLElement>('[data-fit]')) {
      const light = glyphs.closest<HTMLElement>('[data-light]');
      if (!light) continue;
      const word: FittedWord = { light, glyphs, table: null };
      words.push(word);
      byLight.set(light, word);
    }
  }

  const fontSize = (word: FittedWord): number => px(getComputedStyle(word.glyphs).fontSize);

  const fitWord = (word: FittedWord): void => {
    if (!word.table) return;
    const style = getComputedStyle(word.light);
    const available = word.light.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
    const size = fontSize(word);
    if (available <= 0 || size <= 0) return;
    word.glyphs.style.setProperty('--wdth', wdthFor(word.table, available / size).toFixed(2));
  };

  const refit = (): void => {
    for (const word of words) fitWord(word);
  };

  const onChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ a?: HTMLElement; b?: HTMLElement }>).detail;
    for (const light of [detail?.a, detail?.b]) {
      const word = light && byLight.get(light);
      if (word) fitWord(word);
    }
  };

  const view = root instanceof Document ? root.defaultView : root.ownerDocument?.defaultView;
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);
  const observer = view && 'ResizeObserver' in view ? new view.ResizeObserver(refit) : null;

  for (const row of rows) {
    row.addEventListener('glazing:change', onChange);
    observer?.observe(row);
  }

  const measureAndFit = (): void => {
    measure(words);
    refit();
  };

  const face = words[0] ? getComputedStyle(words[0].glyphs) : null;
  const fontsReady =
    face && doc.fonts?.load
      ? doc.fonts.load(`${face.fontWeight} 1em ${face.fontFamily}`).then(
          () => undefined,
          () => undefined,
        )
      : Promise.resolve();

  const ready = fontsReady.then(measureAndFit);

  return {
    refit,
    limitsFor(light: HTMLElement): Limits | undefined {
      const word = byLight.get(light);
      if (!word?.table) return undefined;
      const size = fontSize(word);
      return { min: word.table.min * size, max: word.table.max * size };
    },
    ready,
    destroy(): void {
      observer?.disconnect();
      for (const row of rows) row.removeEventListener('glazing:change', onChange);
    },
  };
}
