(function () {
  try {
    var stored =
      localStorage.getItem('veyroo_ui_state') ||
      localStorage.getItem('kanzen_ui_state');
    var theme = 'system';
    if (stored) {
      var parsed = JSON.parse(stored);
      if (parsed && parsed.state && parsed.state.theme) {
        theme = parsed.state.theme;
      }
    } else {
      var direct =
        localStorage.getItem('veyroo_theme') ||
        localStorage.getItem('kanzen_theme');
      if (direct) theme = direct;
    }
    var isDark =
      theme === 'dark' ||
      (theme === 'system' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    root.setAttribute('data-theme-mode', theme);
  } catch {
    // Ignore storage read errors (e.g. private browsing restrictions)
  }
})();
