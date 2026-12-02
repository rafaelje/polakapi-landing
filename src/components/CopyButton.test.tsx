import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CopyButton from './CopyButton';

describe('CopyButton', () => {
  const writeText = vi.fn<() => Promise<void>>();

  beforeEach(() => {
    writeText.mockReset();
    writeText.mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    window.getSelection()?.removeAllRanges();
    document.body.innerHTML = '';
  });

  it('copies the supplied command and confirms success', async () => {
    render(<CopyButton value="pnpm tauri dev" />);

    fireEvent.click(screen.getByRole('button', { name: /copy command/i }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('pnpm tauri dev'));
    expect(screen.getByText('copied')).toBeInTheDocument();
  });

  it('reports when clipboard access fails', async () => {
    writeText.mockRejectedValueOnce(new Error('Clipboard denied'));
    render(<CopyButton value="pnpm tauri dev" />);

    fireEvent.click(screen.getByRole('button', { name: /copy command/i }));

    expect(await screen.findByText('copy failed')).toBeInTheDocument();
  });

  it('announces the result politely and exposes it as a state for styling', async () => {
    render(<CopyButton value="pnpm tauri dev" />);
    const button = screen.getByRole('button', { name: /copy command/i });

    expect(button).toHaveAttribute('data-status', 'idle');
    expect(screen.getByText('copy')).toHaveAttribute('aria-live', 'polite');

    fireEvent.click(button);

    await waitFor(() => expect(button).toHaveAttribute('data-status', 'copied'));
  });

  it('returns to rest after a moment so it can be used again', async () => {
    vi.useFakeTimers();
    render(<CopyButton value="pnpm tauri dev" resetAfterMs={1000} />);
    const button = screen.getByRole('button', { name: /copy command/i });

    fireEvent.click(button);
    await act(async () => {
      await Promise.resolve();
    });
    expect(button).toHaveAttribute('data-status', 'copied');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(button).toHaveAttribute('data-status', 'idle');
    expect(screen.getByText('copy')).toBeInTheDocument();
  });

  it('selects the command when the clipboard refuses, and says how to finish by hand', async () => {
    writeText.mockRejectedValueOnce(new Error('Clipboard denied'));
    const command = document.createElement('span');
    command.id = 'the-command';
    command.textContent = 'pnpm tauri dev';
    document.body.append(command);
    render(<CopyButton value="pnpm tauri dev" fallbackTargetId="the-command" />);

    fireEvent.click(screen.getByRole('button', { name: /copy command/i }));

    expect(await screen.findByText(/the command is selected/i)).toBeInTheDocument();
    expect(window.getSelection()?.toString()).toBe('pnpm tauri dev');
  });

  it('gives a manual instruction when there is nothing it can select', async () => {
    writeText.mockRejectedValueOnce(new Error('Clipboard denied'));
    render(<CopyButton value="pnpm tauri dev" />);

    fireEvent.click(screen.getByRole('button', { name: /copy command/i }));

    expect(await screen.findByText(/select the command and copy it by hand/i)).toBeInTheDocument();
  });
});
