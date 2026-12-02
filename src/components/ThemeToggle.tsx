import { useState } from 'react';

type Theme = 'dark' | 'light';

/** The rail's glass in each lighting state; mirrored in public/theme.js. */
export const THEME_COLORS: Record<Theme, string> = {
  dark: '#192541',
  light: '#f0f6f6',
};

const THEME_NAMES: Record<Theme, string> = {
  dark: 'blackout',
  light: 'daylight',
};

function getInitialTheme(): Theme {
  if (typeof document === 'undefined') {
    return 'dark';
  }

  const stored = document.documentElement.dataset.theme;
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';

  function toggleTheme() {
    document.documentElement.dataset.theme = nextTheme;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute('content', THEME_COLORS[nextTheme]);
    }
    try {
      localStorage.setItem('polakapi-theme', nextTheme);
    } catch {}
    setTheme(nextTheme);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`${THEME_NAMES[theme]}: use ${nextTheme} theme`}
      onClick={toggleTheme}
    >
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
        {theme === 'dark' ? (
          <path d="M13 9.6A5.4 5.4 0 0 1 6.4 3 5.4 5.4 0 1 0 13 9.6Z" />
        ) : (
          <path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1M10.6 8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z" />
        )}
      </svg>
      <span>{THEME_NAMES[theme]}</span>
    </button>
  );
}
