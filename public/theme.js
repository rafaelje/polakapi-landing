(() => {
  // The rail's glass in each lighting state; mirrored in src/components/ThemeToggle.tsx.
  const colors = { dark: '#192541', light: '#f0f6f6' };
  let theme = 'dark';

  try {
    const savedTheme = localStorage.getItem('polakapi-theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : prefersLight ? 'light' : 'dark';
  } catch {
    theme = 'dark';
  }

  document.documentElement.dataset.theme = theme;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', colors[theme]);
  }
})();
