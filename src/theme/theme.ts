// Theme of the visit (ADR 004). The state is the "data-theme" attribute of the root element, which
// the stylesheets read. The script in the head of "index.html" applies the saved theme before the
// first paint and repeats the key and the value used here: the tests run both together.

export type Theme = 'dark' | 'light';

/** The only data the site keeps in the browser. */
export const THEME_KEY = 'lt-theme';

const listeners = new Set<() => void>();

/** Dark is the default: it is the theme whenever the attribute does not ask for the light one. */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function showTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'light') root.dataset.theme = theme;
  else delete root.dataset.theme;
  // The colour of each theme is written in the template, next to the script that also needs it.
  const colour = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const value = colour?.dataset[theme];
  if (colour && value) colour.content = value;
  for (const listener of listeners) listener();
}

export function chooseTheme(theme: Theme) {
  showTheme(theme);
  // Reaching the storage, or writing to it, may throw: the choice then lasts for this page only.
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

/**
 * A page restored from the back and forward cache comes back as it was left, maybe with a theme
 * changed on another page since then. Without a valid saved choice it stays as it is.
 */
function restoreSavedTheme(event: PageTransitionEvent) {
  if (!event.persisted) return;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(THEME_KEY);
  } catch {}
  if (saved === 'dark' || saved === 'light') showTheme(saved);
}

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('pageshow', restoreSavedTheme);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('pageshow', restoreSavedTheme);
  };
}
