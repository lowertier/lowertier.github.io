// Apply the saved theme before the stylesheet loads.
(() => {
  const storage = 'lowertier-theme';
  const themes = ['Auto', 'Light', 'Night'];
  const system = window.matchMedia('(prefers-color-scheme: dark)');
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
    current = theme;
    const root = document.documentElement;
    if (theme === 'Auto') root.removeAttribute('data-theme');
    else root.dataset.theme = theme === 'Night' ? 'dark' : 'light';

    const dark = theme === 'Night' || (theme === 'Auto' && system.matches);
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0e0f11' : '#ffffff';
    for (const button of document.querySelectorAll('.theme button')) {
      button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
    }
  }

  paint(stored());
  system.addEventListener('change', () => paint(current));
  window.addEventListener('storage', (event) => {
    if (event.key === storage || event.key === null) paint(stored());
  });
  document.addEventListener('DOMContentLoaded', () => {
    paint(current);
    const control = document.querySelector('.theme');
    control.hidden = false;
    for (const button of control.querySelectorAll('button')) {
      button.addEventListener('click', () => {
        const theme = button.dataset.theme;
        paint(theme);
        try {
          if (theme === 'Auto') localStorage.removeItem(storage);
          else localStorage.setItem(storage, theme);
        } catch {
          // The selected theme still applies when browser storage is unavailable.
        }
      });
    }
  });
})();
