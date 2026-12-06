// Simulated evidence (jsdom): server render followed by hydration of the same markup.
import { act } from '@testing-library/react';
import type { Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from './content';
import { pageContent } from './head';
import { mount } from './mount';
import { type Route, routes } from './routes';
import { openThemedPage } from './test/head-script';
import { renderOnServer as render } from './test/server-render';

let root: Root | undefined;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.head.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function container(routeId: string, html: string, year?: number) {
  const element = document.createElement('div');
  element.dataset.route = routeId;
  if (year !== undefined) element.dataset.year = String(year);
  element.innerHTML = html;
  document.body.append(element);
  return element;
}

async function hydrate(element: HTMLElement) {
  const recoverable = vi.fn();
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => {
    root = mount(element, window.location.pathname, { onRecoverableError: recoverable });
  });
  return { recoverable, consoleError };
}

const cases = [
  ...routes.map((route) => [route.id, route.path ?? '/missing', route] as const),
  ['not-found', '/', routes.at(-1) as Route] as const,
  ['not-found', '/apps/com-deus/', routes.at(-1) as Route] as const,
  ['not-found', '/a/very/deep/address', routes.at(-1) as Route] as const,
];

describe('hydration of pre-rendered pages', () => {
  it.each(cases)('hydrates %s at %s without divergence', async (_id, address, route) => {
    const page = await render(route);
    const element = container(page.routeId, page.html, page.year);
    const delivered = element.querySelector('h1');
    window.history.replaceState(null, '', address);

    const { recoverable, consoleError } = await hydrate(element);

    expect(recoverable).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // The delivered nodes were reused, not rendered again.
    expect(element.querySelector('h1')).toBe(delivered);
    expect(delivered?.textContent).toBe(pageContent(route, getContent(route.lang)).heading);
  });

  it.each(cases)(
    'hydrates %s at %s without divergence with the light theme saved',
    async (_id, address, route) => {
      const page = await render(route);
      localStorage.setItem('lt-theme', 'light');
      openThemedPage();
      const element = container(page.routeId, page.html, page.year);
      const delivered = element.querySelector('h1');
      expect(element.querySelector('button')).toBeNull();
      window.history.replaceState(null, '', address);

      const { recoverable, consoleError } = await hydrate(element);

      expect(recoverable).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      expect(element.querySelector('h1')).toBe(delivered);
      expect(document.documentElement.dataset.theme).toBe('light');
      const { themeLabels } = getContent(route.lang);
      expect(element.querySelector(`button[aria-label="${themeLabels.dark}"]`)).not.toBeNull();
    },
  );

  it('reports a divergence, proving the check above can fail', async () => {
    const page = await render(routes[0] as Route);

    const { recoverable } = await hydrate(
      container(page.routeId, page.html.replace('Lucian Tavares', 'Someone else'), page.year),
    );

    expect(recoverable).toHaveBeenCalled();
  });

  // Controlled clock: the page is built at one moment and opened at another.
  it.each([
    ['after the turn of the year', new Date(2030, 11, 31, 23, 59), new Date(2031, 0, 1, 0, 1)],
    ['where it is still the year before', new Date(2031, 0, 1, 0, 1), new Date(2030, 11, 31, 23)],
    ['years later', new Date(2030, 5, 1), new Date(2034, 5, 1)],
    ['in the year of the build', new Date(2030, 5, 1), new Date(2030, 5, 2)],
  ])('shows the year of the visitor %s, without divergence', async (_label, built, opened) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(built);
    const page = await render(routes[0] as Route);
    const element = container(page.routeId, page.html, page.year);
    // The footer of the page, not the ones of the cards.
    const footer = () => element.querySelector(':scope > footer')?.textContent;
    expect(footer()).toContain(`© ${built.getFullYear()} `);
    vi.setSystemTime(opened);

    const { recoverable, consoleError } = await hydrate(element);

    expect(recoverable).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(footer()).toContain(`© ${opened.getFullYear()} Lucian Tavares`);
  });

  it('diverges when the year of the build is not repeated, proving the attribute matters', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2030, 5, 1));
    const page = await render(routes[0] as Route);
    vi.setSystemTime(new Date(2031, 5, 1));

    const { recoverable } = await hydrate(container(page.routeId, page.html));

    expect(recoverable).toHaveBeenCalled();
  });

  it('keeps the delivered HTML when the route identifier is unknown', () => {
    const element = container('unknown', '<main>delivered</main>');

    expect(() => mount(element, '/')).toThrow('Unknown route "unknown"');
    expect(element.textContent).toBe('delivered');
  });

  it('resolves an English address in development, declaring its language', async () => {
    const element = container('', '<!--app-html-->');

    await act(async () => {
      root = mount(element, '/en/');
    });

    expect(element.querySelector('h1')?.textContent).toBe(getContent('en').home.heading);
    expect(document.documentElement.lang).toBe('en');
    document.documentElement.lang = '';
  });

  it('resolves the route from the address when the page was not pre-rendered', async () => {
    const element = container('', '<!--app-html-->');

    await act(async () => {
      root = mount(element, '/apps/movimentos-de-amor/');
    });

    expect(element.querySelector('h1')?.textContent).toBe('Movimentos de Amor');
    expect(document.title).toBe(getContent('pt-BR').apps['movimentos-de-amor'].title);
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});
