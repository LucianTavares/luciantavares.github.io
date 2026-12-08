// Simulated evidence (jsdom): behaviour, state and focus order, with the `display` rules of the
// header applied by hand. Touch, layout, scrolling and resizing are only proven in a real browser.
import { readFileSync } from 'node:fs';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { getContent } from '../content';
import { mount } from '../mount';
import { type Route, routes } from '../routes';
import { parseCss } from '../styles/test-css';
import { openThemedPage } from '../test/head-script';
import { applyHeaderStyles } from '../test/header-styles';
import { renderOnServer } from '../test/server-render';
import { MOBILE_QUERY } from './Navigation';

const content = getContent('pt-BR');
const home = routes[0] as Route;
const appPage = routes[1] as Route;

afterEach(() => {
  document.head.replaceChildren();
  vi.unstubAllGlobals();
});

function open(route: Route = home) {
  applyHeaderStyles('mobile');
  const view = render(<App route={route} content={content} buildYear={2030} />);
  return { ...view, user: userEvent.setup() };
}

const toggle = () => screen.getByRole('button', { name: 'Menu' });
const themeButton = () => screen.getByRole('button', { name: 'Ativar tema claro' });
const navigation = () => screen.getByRole('navigation', { name: 'Navegação principal' });
const item = (name: string) => within(navigation()).getByRole('link', { name });
const focused = () => document.activeElement;

const preventNavigation = (event: Event) => event.preventDefault();

/**
 * Keeps jsdom from following the clicked address: it would fire `popstate`, which also closes the
 * menu and would hide what the click itself does.
 */
const stayOnPage = () => document.addEventListener('click', preventNavigation, true);

afterEach(() => document.removeEventListener('click', preventNavigation, true));

function expectState(expanded: boolean) {
  expect(toggle().getAttribute('aria-expanded')).toBe(String(expanded));
  expect(navigation().getAttribute('data-menu')).toBe(expanded ? 'open' : 'closed');
  expect(within(navigation()).queryAllByRole('link')).toHaveLength(expanded ? 5 : 0);
}

describe('mobile menu', () => {
  it('starts closed, with a button that names the list it controls', () => {
    open();

    expectState(false);
    const list = document.getElementById(toggle().getAttribute('aria-controls') as string);
    expect(list?.querySelectorAll('a')).toHaveLength(5);
    expect(toggle().getAttribute('type')).toBe('button');
  });

  it('opens and closes by click, changing the drawing of the button', async () => {
    const { user } = open();
    const drawing = () => toggle().querySelector('path')?.getAttribute('d');
    const closed = drawing();

    await user.click(toggle());
    expectState(true);
    expect(drawing()).not.toBe(closed);

    await user.click(toggle());
    expectState(false);
    expect(drawing()).toBe(closed);
  });

  it.each(['{Enter}', ' '])('opens and closes with the key "%s"', async (key) => {
    const { user } = open();
    toggle().focus();

    await user.keyboard(key);
    expectState(true);
    await user.keyboard(key);
    expectState(false);
    expect(focused()).toBe(toggle());
  });

  it('keeps the closed items out of the keyboard order', async () => {
    const { user } = open();

    for (const expected of ['#conteudo', '/']) {
      await user.tab();
      expect(focused()?.getAttribute('href')).toBe(expected);
    }
    await user.tab();
    expect(focused()).toBe(toggle());
    await user.tab();
    // From the menu button straight to the controls at its right, passing through no item.
    expect(focused()?.getAttribute('href')).toBe('/en/');
    await user.tab();
    expect(focused()).toBe(themeButton());
    await user.tab();
    // Then the content of the page.
    expect(screen.getByRole('main').contains(focused())).toBe(true);
  });

  it('closes when the keyboard goes past the last item to the language link', async () => {
    const { user } = open();
    toggle().focus();
    await user.keyboard('{Enter}');

    for (let step = 0; step < 6; step++) await user.tab();

    expect(focused()?.getAttribute('href')).toBe('/en/');
    expectState(false);
  });

  it('puts the open items right after the button in the keyboard order', async () => {
    const { user } = open();
    toggle().focus();
    await user.keyboard('{Enter}');
    const visited: (string | null | undefined)[] = [];

    for (let step = 0; step < 5; step++) {
      await user.tab();
      visited.push(focused()?.getAttribute('href'));
    }

    expect(visited).toEqual(['/#sobre', '/#apps', '/#opensource', '/#trajetoria', '/#contato']);
    expectState(true);
  });

  it.each([
    ['on the Home page', home],
    ['on another page', appPage],
  ])('closes with Escape on an item %s, returning the focus to the button', async (_, route) => {
    const { user } = open(route);
    await user.click(toggle());
    await user.tab();
    await user.tab();
    expect(focused()).toBe(item('Apps'));

    await user.keyboard('{Escape}');

    expectState(false);
    expect(focused()).toBe(toggle());
  });

  it('closes with Escape on the button, which keeps the focus', async () => {
    const { user } = open();
    await user.click(toggle());

    await user.keyboard('{Escape}');

    expectState(false);
    expect(focused()).toBe(toggle());
  });

  it('closes with Escape without taking the focus from elsewhere', async () => {
    const { user } = open();
    await user.click(toggle());
    act(() => (focused() as HTMLElement).blur());

    await user.keyboard('{Escape}');

    expectState(false);
    expect(focused()).toBe(document.body);
  });

  it('stays open with other keys', async () => {
    const { user } = open();
    await user.click(toggle());

    await user.keyboard('a{ArrowDown}');

    expectState(true);
  });

  it.each(['click', 'keyboard'])(
    'closes when an item is chosen by %s, moving the focus to its section',
    async (means) => {
      const { user } = open();
      stayOnPage();
      await user.click(toggle());

      if (means === 'click') {
        await user.click(item('Trajetória'));
      } else {
        act(() => item('Trajetória').focus());
        await user.keyboard('{Enter}');
      }

      expectState(false);
      expect(focused()).toBe(document.getElementById('trajetoria'));
    },
  );

  it('closes when an item leads to another page, leaving the focus on the button', async () => {
    const { user } = open(appPage);
    stayOnPage();
    await user.click(toggle());

    await user.click(item('Contato'));

    expectState(false);
    expect(focused()).toBe(toggle());
  });

  it('stays open when an item is opened elsewhere with a modifier key', async () => {
    const { user } = open();
    stayOnPage();
    await user.click(toggle());

    await user.keyboard('{Control>}');
    await user.click(item('Apps'));
    await user.keyboard('{/Control}');

    expectState(true);
  });

  it('closes when the focus moves on to the page it covers', async () => {
    const { user } = open();
    await user.click(toggle());

    for (let step = 0; step < 5; step++) await user.tab();
    expectState(true);
    act(() => screen.getByRole('main').focus());

    expectState(false);
  });

  it.each([
    ['going back or forward in history', () => new PopStateEvent('popstate')],
    [
      'returning from the back and forward cache',
      () => Object.assign(new Event('pageshow'), { persisted: true }),
    ],
  ])('closes when %s', async (_label, event) => {
    const { user } = open();
    await user.click(toggle());

    act(() => {
      window.dispatchEvent(event());
    });

    expectState(false);
  });

  it('stays open on the first showing of the page', async () => {
    const { user } = open();
    await user.click(toggle());

    act(() => {
      window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: false }));
    });

    expectState(true);
  });

  it('closes when the screen grows past the breakpoint, and stays closed on the way back', async () => {
    const listeners = new Set<(event: { matches: boolean }) => void>();
    const matchMedia = vi.fn(() => ({
      matches: true,
      addEventListener: (_: string, listener: (event: { matches: boolean }) => void) =>
        listeners.add(listener),
      removeEventListener: (_: string, listener: (event: { matches: boolean }) => void) =>
        listeners.delete(listener),
    }));
    vi.stubGlobal('matchMedia', matchMedia);
    const resize = (mobile: boolean) =>
      act(() => {
        for (const listener of [...listeners]) listener({ matches: mobile });
      });
    const { user } = open();
    await user.click(toggle());
    expect(matchMedia).toHaveBeenCalledWith(MOBILE_QUERY);

    resize(false);
    expectState(false);
    resize(true);
    expectState(false);
    expect(listeners.size).toBe(0);

    await user.click(toggle());
    expectState(true);
  });

  it('offers no menu button on wide screens, where the five items stay in view', () => {
    applyHeaderStyles('desktop');
    render(<App route={home} content={content} buildYear={2030} />);

    // The theme button is the only one left in the header.
    expect(within(screen.getByRole('banner')).getAllByRole('button')).toEqual([themeButton()]);
    expect(within(navigation()).getAllByRole('link')).toHaveLength(5);
  });
});

describe('without the script', () => {
  let root: Root | undefined;

  afterEach(async () => {
    await act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();
  });

  it.each(routes.map((route) => [route.id, route] as const))(
    '%s delivers the navigation in view, and gets the buttons only once the script runs',
    async (_id, route) => {
      applyHeaderStyles('mobile');
      const page = await renderOnServer(route);
      const element = document.createElement('div');
      element.dataset.route = page.routeId;
      element.dataset.year = String(page.year);
      element.innerHTML = page.html;
      document.body.append(element);

      const { navigationLabel, themeLabels } = getContent(route.lang);
      const own = () => screen.getByRole('navigation', { name: navigationLabel });
      const links = () => within(own()).queryAllByRole('link');
      expect(element.querySelector('button')).toBeNull();
      expect(element.querySelector('[data-menu]')).toBeNull();
      expect(links()).toHaveLength(5);

      const recoverable = vi.fn();
      await act(async () => {
        root = mount(element, '/', { onRecoverableError: recoverable });
      });

      expect(recoverable).not.toHaveBeenCalled();
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
      expect(links()).toHaveLength(0);
      // The menu button first, the theme button to its right.
      expect(within(screen.getByRole('banner')).getAllByRole('button')).toEqual([
        toggle(),
        screen.getByRole('button', { name: themeLabels.light }),
      ]);
    },
  );
});

describe('navigation while the site starts', () => {
  afterEach(() => {
    delete document.documentElement.dataset.nav;
    vi.useRealTimers();
  });

  it('waits behind the button from the first paint', () => {
    vi.useFakeTimers();
    openThemedPage();

    expect(document.documentElement.dataset.nav).toBe('pending');
  });

  it.each([
    ['a script fails', () => window.dispatchEvent(new Event('error'))],
    ['the site takes too long to start', () => vi.advanceTimersByTime(8000)],
  ])('comes back into view when %s', (_label, happen) => {
    vi.useFakeTimers();
    openThemedPage();

    happen();

    expect(document.documentElement.dataset.nav).toBeUndefined();
  });
});

describe('menu styles', () => {
  const header = parseCss(readFileSync('src/layout/Header.module.css', 'utf8'));
  const mobile = header.filter(({ atRules }) => atRules.includes(`@media ${MOBILE_QUERY}`));
  const of = (selector: string) =>
    Object.fromEntries(
      mobile.filter((item) => item.selector === selector).map((i) => [i.property, i.value]),
    );

  // A rule hiding the list without an attribute written by a script would hide it for good.
  it('hide the list only while the site starts or when the menu is closed, on small screens', () => {
    const hiding = header.filter(
      ({ selector, property, value }) =>
        /\.(list|nav|link)\b/.test(selector) &&
        !selector.includes('.toggle') &&
        ((property === 'display' && value === 'none') || property === 'visibility'),
    );

    expect(hiding).toEqual(
      [
        '.nav[data-menu="closed"] .list',
        ':root[data-nav="pending"] .nav:not([data-menu]) .list',
      ].map((selector) => ({
        atRules: [`@media ${MOBILE_QUERY}`],
        selector,
        property: 'display',
        value: 'none',
      })),
    );
  });

  it('let the open menu scroll within the height of the screen', () => {
    expect(of('.nav[data-menu] .list')).toMatchObject({
      position: 'absolute',
      'max-height': 'calc(100dvh - var(--size-header) - var(--border-width))',
      'overflow-y': 'auto',
    });
  });

  it('reserve for the anchors the height of the header delivered with and without the script', () => {
    const heights = parseCss(readFileSync('src/styles/tokens.css', 'utf8'))
      .filter(({ property }) => property === '--size-header')
      .map(({ atRules, selector, value }) => [atRules.join(), selector, value]);

    expect(heights).toEqual([
      ['', ':root', '4rem'],
      [`@media ${MOBILE_QUERY}`, ':root', '7rem'],
      [`@media ${MOBILE_QUERY}`, ':root:has([data-menu]), :root[data-nav="pending"]', '4rem'],
    ]);
  });
});
