// Apply the saved theme before the stylesheet paints to prevent FOUC.
(() => {
  const storage = 'lowertier-theme';
  const themes = ['Auto', 'Light', 'Night'];
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set();
  let current = 'Auto';

  function stored() {
    try {
      const value = localStorage.getItem(storage);
      return themes.includes(value) ? value : 'Auto';
    } catch {
      return 'Auto';
    }
  }

  function paint(theme) {
    current = themes.includes(theme) ? theme : 'Auto';
    const root = document.documentElement;
    const scheme = current === 'Night' ? 'dark' : current === 'Light' ? 'light' : 'light dark';
    if (current === 'Auto') root.removeAttribute('data-theme');
    else root.dataset.theme = scheme;

    const schemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (schemeMeta) schemeMeta.content = scheme;

    const dark = current === 'Night' || (current === 'Auto' && system.matches);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = dark ? '#0e0f11' : '#ffffff';

    for (const fn of listeners) fn(current);
  }

  function set(theme) {
    if (!themes.includes(theme)) return;
    paint(theme);
    try {
      if (theme === 'Auto') localStorage.removeItem(storage);
      else localStorage.setItem(storage, theme);
    } catch {
      // The selected theme still applies when browser storage is unavailable.
    }
  }

  paint(stored());
  system.addEventListener('change', () => paint(current));
  window.addEventListener('storage', (event) => {
    if (event.key === storage || event.key === null) paint(stored());
  });

  window.__lowertierTheme = {
    get: () => current,
    set,
    subscribe(fn) {
      listeners.add(fn);
      fn(current);
      return () => listeners.delete(fn);
    },
  };
})();
