// Simulated evidence (jsdom): server render followed by hydration of the same markup.
import { act } from '@testing-library/react';
import type { Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContent } from './content';
import { render } from './entry-server';
import { pageContent } from './head';
import { mount } from './mount';
import { type Route, routes } from './routes';

let root: Root | undefined;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

function container(routeId: string, html: string) {
  const element = document.createElement('div');
  element.dataset.route = routeId;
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
    const element = container(page.routeId, page.html);
    const delivered = element.querySelector('h1');
    window.history.replaceState(null, '', address);

    const { recoverable, consoleError } = await hydrate(element);

    expect(recoverable).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // The delivered nodes were reused, not rendered again.
    expect(element.querySelector('h1')).toBe(delivered);
    expect(delivered?.textContent).toBe(pageContent(route, getContent(route.lang)).heading);
  });

  it('reports a divergence, proving the check above can fail', async () => {
    const page = await render(routes[0] as Route);

    const { recoverable } = await hydrate(
      container(page.routeId, page.html.replace('Lucian Tavares', 'Someone else')),
    );

    expect(recoverable).toHaveBeenCalled();
  });

  it('keeps the delivered HTML when the route identifier is unknown', () => {
    const element = container('unknown', '<main>delivered</main>');

    expect(() => mount(element, '/')).toThrow('Unknown route "unknown"');
    expect(element.textContent).toBe('delivered');
  });

  it('resolves the route from the address when the page was not pre-rendered', async () => {
    const element = container('', '<!--app-html-->');

    await act(async () => {
      root = mount(element, '/apps/movimentos-de-amor/');
    });

    expect(element.querySelector('h1')?.textContent).toBe('Movimentos de Amor');
    expect(document.title).toBe('Movimentos de Amor | Lucian Tavares');
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});
