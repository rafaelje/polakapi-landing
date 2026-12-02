import { useEffect, useRef, useState } from 'react';

interface CopyButtonProps {
  value: string;
  /** Id of the element holding the text; it is selected when the clipboard refuses, so a manual copy is one key away. */
  fallbackTargetId?: string;
  /** How long the result stays on the button before it returns to rest. */
  resetAfterMs?: number;
}

type Status = 'idle' | 'copied' | 'failed';

const LABELS: Record<Status, string> = {
  idle: 'copy',
  copied: 'copied',
  failed: 'copy failed',
};

function selectText(id: string | undefined) {
  const target = id ? document.getElementById(id) : null;
  const selection = window.getSelection?.();
  if (!target || !selection) {
    return false;
  }

  const range = document.createRange();
  range.selectNodeContents(target);
  selection.removeAllRanges();
  selection.addRange(range);
  return true;
}

export default function CopyButton({ value, fallbackTargetId, resetAfterMs = 2600 }: CopyButtonProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [selected, setSelected] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function settle(next: Status) {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), resetAfterMs);
  }

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);
      setSelected(false);
      settle('copied');
    } catch {
      setSelected(selectText(fallbackTargetId));
      settle('failed');
    }
  }

  return (
    <button type="button" className="copy-button label" aria-label="Copy command" data-status={status} onClick={copyValue}>
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {status === 'copied' ? (
          <path d="m3.5 8.5 3 3 6-7" />
        ) : (
          <path d="M5.5 5.5v-2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2m-8-4h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z" />
        )}
      </svg>
      <span aria-live="polite">
        {LABELS[status]}
        {status === 'failed' && (
          <span className="vh">
            {selected ? '. The command is selected: press Control or Command C.' : '. Select the command and copy it by hand.'}
          </span>
        )}
      </span>
    </button>
  );
}
