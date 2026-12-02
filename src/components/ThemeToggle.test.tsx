import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle, { THEME_COLORS } from './ThemeToggle';

function addThemeColorMeta(content: string, media?: string) {
  const themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  themeColor.content = content;
  if (media) themeColor.media = media;
  document.head.append(themeColor);
  return themeColor;
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'dark';
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.remove();
    addThemeColorMeta(THEME_COLORS.dark);
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('switches the document between dark and light themes', () => {
    render(<ThemeToggle />);

    expect(screen.getByText('blackout')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /use light theme/i }));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('polakapi-theme')).toBe('light');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f0f6f6');
    expect(screen.getByText('daylight')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /use dark theme/i })).toBeInTheDocument();
  });

  it('keeps working when theme persistence is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage denied');
    });
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole('button', { name: /use light theme/i }));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('button', { name: /use dark theme/i })).toBeInTheDocument();
  });

  it('names itself with the theme it shows, so the visible label is part of its name', () => {
    render(<ThemeToggle />);

    expect(screen.getByRole('button')).toHaveAccessibleName('blackout: use light theme');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAccessibleName('daylight: use dark theme');
  });

  it('updates every theme-color meta, including the per-scheme pair the page ships', () => {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.remove();
    const light = addThemeColorMeta(THEME_COLORS.light, '(prefers-color-scheme: light)');
    const dark = addThemeColorMeta(THEME_COLORS.dark, '(prefers-color-scheme: dark)');
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole('button', { name: /use light theme/i }));

    expect(light).toHaveAttribute('content', THEME_COLORS.light);
    expect(dark).toHaveAttribute('content', THEME_COLORS.light);
  });

  it('follows the system preference when no theme has been set on the document', () => {
    delete document.documentElement.dataset.theme;
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: query.includes('light'), media: query })),
    );
    render(<ThemeToggle />);

    expect(screen.getByText('daylight')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
