import { readFileSync } from 'node:fs';

/** The template of every page, as a document. */
export const template = () =>
  new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');

/**
 * Opens a page of the template in the test DOM, as far as the theme goes: a new root element and
 * colour meta, then the inline script of the head, run as written.
 */
export function openThemedPage() {
  const source = template();
  const meta = source.querySelector('meta[name="theme-color"]');
  const script = source.querySelector('head script:not([src])');
  if (!meta || !script?.textContent) throw new Error('Template without theme meta or script');
  delete document.documentElement.dataset.theme;
  document.head.querySelector('meta[name="theme-color"]')?.remove();
  document.head.append(document.importNode(meta, true));
  new Function(script.textContent)();
}

export const themeColour = () =>
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content;
