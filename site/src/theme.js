export function syncTheme(onChange) {
  const root = document.documentElement;
  const button = document.querySelector('.sky-button');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const links = Array.from(document.querySelectorAll('a[data-theme-nav], .examples a'), link => [link, link.getAttribute('href')]);
  const labels = { system: 'Browser default', light: 'Light', dark: 'Dark' };
  let mode;

  function nextMode() {
    const preferred = system.matches ? 'dark' : 'light';
    if (mode === 'system') return preferred === 'dark' ? 'light' : 'dark';
    return mode === preferred ? 'system' : preferred;
  }

  function apply() {
    const dark = mode === 'dark' || (mode === 'system' && system.matches);
    root.dataset.theme = mode;
    root.classList.toggle('dusk', dark);
    document.querySelector('meta[name="theme-color"]').content = dark ? '#101e26' : '#f5f6ef';
    button.title = `Color theme: ${labels[mode]}. Switch to ${labels[nextMode()]}.`;
    button.setAttribute('aria-label', button.title);
    onChange?.();
  }

  function read() {
    const setting = new URL(location.href).searchParams.get('theme');
    mode = setting === 'dark' || setting === 'light' ? setting : 'system';
    for (const [link, href] of links) {
      if (mode === 'system') {
        link.setAttribute('href', href);
      } else {
        const target = new URL(href, location.href);
        if (target.origin !== location.origin) continue;
        target.searchParams.set('theme', mode);
        link.href = target;
      }
    }
    apply();
  }

  button.addEventListener('click', () => {
    const url = new URL(location.href);
    const next = nextMode();
    if (next === 'system') url.searchParams.delete('theme');
    else url.searchParams.set('theme', next);
    history.replaceState(history.state, '', url);
    read();
  });
  system.addEventListener('change', apply);
  window.addEventListener('popstate', read);
  window.addEventListener('pageshow', event => { if (event.persisted) read(); });
  read();
  button.hidden = false;
}

if (document.querySelector('.legal-section')) syncTheme();
