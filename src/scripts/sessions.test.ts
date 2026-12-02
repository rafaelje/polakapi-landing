import { fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { initSessions, mulberry32, PaneRunner, type SessionsController } from './sessions';

function pane(): HTMLElement {
  document.body.innerHTML = `
    <figure data-sessions>
      <div data-session="claude">
        <div class="app-lines">
          <div class="t" data-kind="prompt" data-task-start>first prompt</div>
          <div class="t" data-kind="step">Read a file</div>
          <div class="t" data-kind="prompt" data-task-start hidden>go</div>
          <div class="t" data-kind="out" hidden>All done.</div>
        </div>
      </div>
    </figure>
    <button data-sessions-toggle hidden><span data-sessions-label>Pause sessions</span></button>`;
  return document.querySelector<HTMLElement>('[data-session]') as HTMLElement;
}

const lines = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[data-kind]')];

/** Step the runner in small slices until a condition holds; fails the test if it never does. */
function advanceUntil(runner: PaneRunner, condition: () => boolean, limitMs = 30_000): number {
  let elapsed = 0;
  while (!condition() && elapsed < limitMs) {
    runner.advance(20);
    elapsed += 20;
  }
  expect(condition()).toBe(true);
  return elapsed;
}
const shown = (root: HTMLElement) => lines(root).filter((line) => !line.hidden);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('mulberry32', () => {
  it('repeats for a seed and stays inside [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const values = Array.from({ length: 50 }, () => a());
    expect(values).toEqual(Array.from({ length: 50 }, () => b()));
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(mulberry32(43)()).not.toBe(values[0]);
  });
});

describe('PaneRunner', () => {
  it('starts from the transcript already on screen instead of clearing it', () => {
    const root = pane();
    const runner = new PaneRunner(root, 1);

    expect(runner.visibleLines).toBe(2);
    runner.advance(0);
    expect(shown(root).map((line) => line.textContent)).toEqual(['first prompt', 'Read a file']);
  });

  it('types a prompt one character at a time behind a cursor, then prints the reply', () => {
    const root = pane();
    const runner = new PaneRunner(root, 1);
    const prompt = lines(root)[2];

    advanceUntil(runner, () => !prompt.hidden);
    expect(prompt.querySelector('.t-cursor')).not.toBeNull();
    expect(prompt.textContent).toBe('');

    advanceUntil(runner, () => prompt.textContent === 'g');
    expect(prompt.querySelector('.t-cursor')).not.toBeNull();

    advanceUntil(runner, () => prompt.textContent === 'go' && prompt.querySelector('.t-cursor') === null);
    advanceUntil(runner, () => runner.visibleLines === 4);
    expect(lines(root)[3].textContent).toBe('All done.');
  });

  it('waits at an idle prompt, clears, and begins the first task again', () => {
    const root = pane();
    const runner = new PaneRunner(root, 1);

    advanceUntil(runner, () => runner.visibleLines === 4);
    advanceUntil(runner, () => root.querySelector('.t:not([data-kind]) .t-cursor') !== null);

    advanceUntil(runner, () => runner.visibleLines === 0);
    expect(root.querySelector('.t:not([data-kind])')).toBeNull();

    const first = lines(root)[0];
    advanceUntil(runner, () => !first.hidden);
    advanceUntil(runner, () => first.textContent === 'first prompt');
    expect(lines(root)[1].hidden).toBe(true);
  });

  it('holds the transcript to the bottom of its pane with a transform, not with layout', () => {
    const root = pane();
    const body = root.querySelector<HTMLElement>('.app-lines') as HTMLElement;
    Object.defineProperty(root, 'clientHeight', { configurable: true, get: () => 200 });
    Object.defineProperty(body, 'offsetHeight', { configurable: true, get: () => 260 });
    const runner = new PaneRunner(root, 1);

    expect(root).toHaveClass('is-scripted');
    expect(body.style.transform).toBe('translateY(-60px)');

    Object.defineProperty(body, 'offsetHeight', { configurable: true, get: () => 120 });
    runner.anchor();
    expect(body.style.transform).toBe('translateY(80px)');
  });

  it('never moves on its own', () => {
    const root = pane();
    const runner = new PaneRunner(root, 1);
    runner.advance(0);
    runner.advance(0);
    expect(runner.visibleLines).toBe(2);
  });
});

describe('initSessions', () => {
  let controller: SessionsController | null = null;

  afterEach(() => {
    controller?.destroy();
    controller = null;
    vi.unstubAllGlobals();
  });

  function frames() {
    const queue = new Map<number, (time: number) => void>();
    let next = 1;
    return {
      queue,
      requestFrame: (callback: (time: number) => void) => {
        queue.set(next, callback);
        return next++;
      },
      cancelFrame: (handle: number) => {
        queue.delete(handle);
      },
      run(time: number) {
        const pending = [...queue.entries()];
        queue.clear();
        for (const [, callback] of pending) callback(time);
      },
    };
  }

  it('returns nothing when the page has no app view', () => {
    document.body.innerHTML = '<p>no demo</p>';
    expect(initSessions()).toBeNull();
  });

  it('plays on a frame loop and reveals the pause control', () => {
    const root = pane();
    const loop = frames();
    controller = initSessions(document, { reducedMotion: false, ...loop });
    const button = document.querySelector<HTMLButtonElement>('[data-sessions-toggle]') as HTMLButtonElement;
    const host = document.querySelector('[data-sessions]') as HTMLElement;

    expect(button.hidden).toBe(false);
    expect(button).toHaveTextContent('Pause sessions');
    expect(host).toHaveClass('is-playing');
    expect(loop.queue.size).toBe(1);

    loop.run(0);
    for (let time = 100; time <= 3000; time += 100) loop.run(time);
    expect(shown(root).length).toBeGreaterThan(2);
  });

  it('pauses and resumes from the control, keeping what is on screen', () => {
    const root = pane();
    const loop = frames();
    controller = initSessions(document, { reducedMotion: false, ...loop });
    const button = document.querySelector<HTMLButtonElement>('[data-sessions-toggle]') as HTMLButtonElement;
    const host = document.querySelector('[data-sessions]') as HTMLElement;

    fireEvent.click(button);
    expect(controller?.playing).toBe(false);
    expect(button).toHaveTextContent('Play sessions');
    expect(button.dataset.state).toBe('paused');
    expect(host).not.toHaveClass('is-playing');
    expect(loop.queue.size).toBe(0);
    expect(shown(root)).toHaveLength(2);

    fireEvent.click(button);
    expect(controller?.playing).toBe(true);
    expect(button).toHaveTextContent('Pause sessions');
    expect(loop.queue.size).toBe(1);
  });

  it('does not start by itself when reduced motion is requested, but can be played', () => {
    const root = pane();
    const loop = frames();
    controller = initSessions(document, { reducedMotion: true, ...loop });
    const button = document.querySelector<HTMLButtonElement>('[data-sessions-toggle]') as HTMLButtonElement;

    expect(controller?.playing).toBe(false);
    expect(button).toHaveTextContent('Play sessions');
    expect(loop.queue.size).toBe(0);
    expect(shown(root)).toHaveLength(2);

    controller?.play();
    expect(loop.queue.size).toBe(1);
  });

  it('reanchors a paused transcript when its content height changes without a pane resize', () => {
    const root = pane();
    const body = root.querySelector<HTMLElement>('.app-lines') as HTMLElement;
    const observed = new Set<Element>();
    let notify = () => {};
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { notify = callback; }
      observe(target: Element) { observed.add(target); }
      disconnect() { observed.clear(); }
    });
    let paneHeight = 200;
    let contentHeight = 120;
    Object.defineProperty(root, 'clientHeight', { get: () => paneHeight });
    Object.defineProperty(body, 'offsetHeight', { get: () => contentHeight });
    const loop = frames();
    controller = initSessions(document, { reducedMotion: true, ...loop });
    expect(body.style.transform).toBe('translateY(80px)');

    // A late font swap wraps more lines, without changing the pane or advancing playback.
    contentHeight = 260;
    if (observed.has(body)) notify();
    expect(root.clientHeight).toBe(200);
    expect(body.style.transform).toBe('translateY(-60px)');
    expect(controller?.playing).toBe(false);
    expect(loop.queue.size).toBe(0);
    expect(shown(root).map((line) => line.textContent)).toEqual(['first prompt', 'Read a file']);

    // The original pane-resize correction and observer cleanup must still work.
    paneHeight = 240;
    if (observed.has(root)) notify();
    expect(body.style.transform).toBe('translateY(-20px)');
    controller?.destroy();
    controller = null;
    expect(observed.size).toBe(0);
  });

  it('caps a long gap between frames so a returning tab does not fast-forward', () => {
    const root = pane();
    const loop = frames();
    controller = initSessions(document, { reducedMotion: false, ...loop });

    loop.run(0);
    loop.run(60_000);
    expect(shown(root)).toHaveLength(2);
  });
});
