/**
 * Sessions: the scripted terminal transcripts in the app view.
 *
 * The transcripts are plain markup: every line is a `.t` element inside a `[data-session]`
 * pane, and lines after the first task carry `hidden`. Without script the first task simply
 * reads as finished output. With script each pane continues from what is already on screen,
 * at its own pace, so several panes are visibly working at once.
 *
 * Time is passed in by the caller (`advance(ms)`), which keeps the player deterministic and
 * lets it pause exactly where it is.
 */

interface Line {
  el: HTMLElement;
  text: string;
  typed: boolean;
}

/** Small seeded generator so each pane keeps its own rhythm from load to load. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPED_KINDS = new Set(['prompt', 'cmd']);

const PAUSE: Record<string, [base: number, spread: number]> = {
  beforeTyping: [700, 900],
  key: [26, 46],
  afterTyping: [380, 520],
  step: [620, 900],
  ok: [420, 380],
  out: [900, 700],
  dim: [260, 380],
  hold: [2600, 1800],
  afterClear: [350, 500],
};

export class PaneRunner {
  private readonly lines: Line[];
  private readonly random: () => number;
  private readonly cursor: HTMLElement;
  private readonly idle: HTMLElement;
  private readonly body: HTMLElement;
  private index: number;
  private wait: number;
  private typing: { line: Line; node: Text; chars: number } | null = null;
  private holding = false;

  constructor(
    private readonly root: HTMLElement,
    seed: number,
  ) {
    const doc = root.ownerDocument;
    this.body = root.querySelector<HTMLElement>('.app-lines') ?? root;
    this.random = mulberry32(seed);
    this.lines = [...root.querySelectorAll<HTMLElement>('.t')].map((el) => ({
      el,
      text: el.textContent?.trim() ?? '',
      typed: TYPED_KINDS.has(el.dataset.kind ?? ''),
    }));
    for (const line of this.lines) line.el.textContent = line.text;

    this.cursor = doc.createElement('i');
    this.cursor.className = 't-cursor';

    const firstTyped = this.lines.find((line) => line.typed);
    this.idle = doc.createElement('div');
    this.idle.className = `t t--${firstTyped?.el.dataset.kind ?? 'prompt'}`;

    const firstHidden = this.lines.findIndex((line) => line.el.hidden);
    this.index = firstHidden === -1 ? this.lines.length : firstHidden;
    this.wait = this.pause('beforeTyping') * 0.6;

    if (this.body !== root) {
      root.classList.add('is-scripted');
      this.anchor();
    }
  }

  /**
   * Hold the transcript to the bottom edge of its pane. The offset is a transform, so lines
   * that are already on screen never move in layout when another one arrives.
   */
  anchor(): void {
    if (this.body === this.root) return;
    const style = this.root.ownerDocument.defaultView?.getComputedStyle(this.root);
    const padding = style ? (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0) : 0;
    const free = this.root.clientHeight - padding - this.body.offsetHeight;
    this.body.style.transform = `translateY(${Math.round(free)}px)`;
  }

  /** Number of transcript lines currently on screen. */
  get visibleLines(): number {
    return this.lines.filter((line) => !line.el.hidden).length;
  }

  advance(ms: number): void {
    if (this.lines.length === 0) return;
    this.wait -= ms;
    let guard = 0;
    while (this.wait <= 0 && guard < 500) {
      this.step();
      guard += 1;
    }
    if (guard > 0) this.anchor();
  }

  private pause(kind: string): number {
    const [base, spread] = PAUSE[kind] ?? PAUSE.out;
    return base + this.random() * spread;
  }

  private step(): void {
    if (this.typing) {
      this.typeNext();
      return;
    }

    if (this.index >= this.lines.length) {
      if (this.holding) {
        this.clear();
      } else {
        this.holding = true;
        this.idle.replaceChildren(this.cursor);
        this.body.append(this.idle);
        this.wait += this.pause('hold');
      }
      return;
    }

    const line = this.lines[this.index];
    if (line.typed) {
      const node = this.root.ownerDocument.createTextNode('');
      line.el.replaceChildren(node, this.cursor);
      line.el.hidden = false;
      this.typing = { line, node, chars: 0 };
      this.wait += this.pause('beforeTyping');
      return;
    }

    line.el.hidden = false;
    this.index += 1;
    this.wait += this.pause(line.el.dataset.kind ?? 'out');
  }

  private typeNext(): void {
    const typing = this.typing;
    if (!typing) return;
    typing.chars += 1;
    typing.node.data = typing.line.text.slice(0, typing.chars);
    if (typing.chars >= typing.line.text.length) {
      this.cursor.remove();
      this.typing = null;
      this.index += 1;
      this.wait += this.pause('afterTyping');
    } else {
      this.wait += this.pause('key');
    }
  }

  private clear(): void {
    this.holding = false;
    this.idle.remove();
    this.cursor.remove();
    for (const line of this.lines) {
      line.el.hidden = true;
      line.el.textContent = line.text;
    }
    this.index = 0;
    this.wait += this.pause('afterClear');
  }
}

export interface SessionsEnv {
  reducedMotion: boolean;
  requestFrame: (callback: (time: number) => void) => number;
  cancelFrame: (handle: number) => void;
}

export interface SessionsController {
  readonly playing: boolean;
  play(): void;
  pause(): void;
  /** Move every pane forward by `ms`, whether or not the frame loop is running. */
  advance(ms: number): void;
  destroy(): void;
}

const MAX_FRAME_MS = 120;

export function initSessions(root: ParentNode = document, env: Partial<SessionsEnv> = {}): SessionsController | null {
  const host = root.querySelector<HTMLElement>('[data-sessions]');
  if (!host) return null;

  const doc = host.ownerDocument;
  const view = doc.defaultView;
  const reducedMotion = env.reducedMotion ?? view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const requestFrame = env.requestFrame ?? ((callback) => view?.requestAnimationFrame(callback) ?? 0);
  const cancelFrame = env.cancelFrame ?? ((handle) => view?.cancelAnimationFrame(handle));

  const runners = [...host.querySelectorAll<HTMLElement>('[data-session]')].map(
    (pane, index) => new PaneRunner(pane, 11 + index * 7919),
  );
  const button = root.querySelector<HTMLButtonElement>('[data-sessions-toggle]');
  const label = button?.querySelector<HTMLElement>('[data-sessions-label]') ?? null;

  let wanted = !reducedMotion;
  let inView = true;
  let frame: number | null = null;
  let last: number | undefined;

  const advance = (ms: number): void => {
    for (const runner of runners) runner.advance(ms);
  };

  const tick = (time: number): void => {
    const elapsed = last === undefined ? 0 : Math.min(time - last, MAX_FRAME_MS);
    last = time;
    advance(elapsed);
    frame = requestFrame(tick);
  };

  const sync = (): void => {
    const run = wanted && inView && !doc.hidden;
    host.classList.toggle('is-playing', run);
    if (button) button.dataset.state = wanted ? 'playing' : 'paused';
    if (label) label.textContent = wanted ? 'Pause sessions' : 'Play sessions';
    if (run && frame === null) {
      last = undefined;
      frame = requestFrame(tick);
    } else if (!run && frame !== null) {
      cancelFrame(frame);
      frame = null;
    }
  };

  const onToggle = (): void => {
    wanted = !wanted;
    sync();
  };
  const onVisibility = (): void => sync();

  button?.addEventListener('click', onToggle);
  doc.addEventListener('visibilitychange', onVisibility);
  if (button) button.hidden = false;

  const resizeObserver =
    view && 'ResizeObserver' in view
      ? new view.ResizeObserver(() => {
          for (const runner of runners) runner.anchor();
        })
      : null;
  for (const target of host.querySelectorAll<HTMLElement>('[data-session], [data-session] .app-lines')) {
    resizeObserver?.observe(target);
  }

  const observer =
    view && 'IntersectionObserver' in view
      ? new view.IntersectionObserver(
          (entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            sync();
          },
          { threshold: 0.02 },
        )
      : null;
  observer?.observe(host);

  sync();

  return {
    get playing(): boolean {
      return wanted;
    },
    play(): void {
      wanted = true;
      sync();
    },
    pause(): void {
      wanted = false;
      sync();
    },
    advance,
    destroy(): void {
      wanted = false;
      sync();
      observer?.disconnect();
      resizeObserver?.disconnect();
      button?.removeEventListener('click', onToggle);
      doc.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
