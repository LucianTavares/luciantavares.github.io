// Simulated evidence (jsdom): the inline script of the template run as written, then the button.
// Storage failures are mocks. Persistence across real documents, the absence of a flash and a
// storage blocked by the browser are only proven in a real browser.
import { readFileSync } from 'node:fs';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { iconPaths } from '../components/icon-paths';
import { getContent } from '../content';
import { type Route, routes } from '../routes';
import { parseCss } from '../styles/test-css';
import { openThemedPage, template, themeColour } from '../test/head-script';
import { THEME_KEY } from './theme';

const content = getContent('pt-BR');
const home = routes[0] as Route;
const TO_LIGHT = 'Ativar tema claro';
const TO_DARK = 'Ativar tema escuro';

const tokens = parseCss(readFileSync('src/styles/tokens.css', 'utf8'));
const surface = (selector: string) =>
  tokens.find((item) => item.selector === selector && item.property === '--color-surface')?.value;
const DARK = surface(':root') as string;
const LIGHT = surface(':root[data-theme="light"]') as string;

let storageDescriptor: PropertyDescriptor;

beforeEach(() => {
  storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage') as never;
});

afterEach(() => {
  Object.defineProperty(globalThis, 'localStorage', storageDescriptor);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.head.replaceChildren();
});

/** Opens a page: the script of the head first, then the site. */
function visit(route: Route = home) {
  openThemedPage();
  const view = render(<App route={route} content={content} buildYear={2030} />);
  return { ...view, user: userEvent.setup() };
}

const button = () =>
  within(screen.getByRole('banner')).getByRole('button', { name: /^Ativar tema/ });

function expectTheme(theme: 'dark' | 'light') {
  const light = theme === 'light';
  expect(document.documentElement.getAttribute('data-theme')).toBe(light ? 'light' : null);
  expect(themeColour()).toBe(light ? LIGHT : DARK);
  expect(button().getAttribute('aria-label')).toBe(light ? TO_DARK : TO_LIGHT);
}

const restore = (persisted: boolean) =>
  act(() => {
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted }));
  });

const denied = () => {
  throw new DOMException('denied', 'SecurityError');
};

describe('script in the head of the template', () => {
  it('is a plain inline script, run before any stylesheet', () => {
    const head = [...template().head.children];
    const script = head.findIndex((element) => element.matches('script'));
    const styles = head.findIndex((element) => element.matches('style, link[rel="stylesheet"]'));
    const meta = head.findIndex((element) => element.matches('meta[name="theme-color"]'));

    expect(script).toBeGreaterThan(meta);
    expect(meta).toBeGreaterThanOrEqual(0);
    expect(styles === -1 || styles > script).toBe(true);
    // Deferred, asynchronous or module scripts would run after the first paint.
    expect([...(head[script] as Element).attributes]).toEqual([]);
    expect(template().querySelectorAll('link[rel="stylesheet"], style')).toHaveLength(0);
  });

  it('declares the surface colour of each theme for the browser, dark first', () => {
    const meta = template().querySelector<HTMLMetaElement>('meta[name="theme-color"]');

    expect(DARK).toBeDefined();
    expect(LIGHT).toBeDefined();
    expect(meta?.content).toBe(DARK);
    expect(meta?.dataset).toMatchObject({ dark: DARK, light: LIGHT });
  });

  it('uses the key of the button', () => {
    expect(THEME_KEY).toBe('lt-theme');
    expect(template().querySelector('head script')?.textContent).toContain(`'${THEME_KEY}'`);
  });

  it('goes with stylesheets that give each theme its colour scheme', () => {
    const scheme = (selector: string) =>
      tokens.find((item) => item.selector === selector && item.property === 'color-scheme')?.value;

    expect(scheme(':root')).toBe('dark');
    expect(scheme(':root[data-theme="light"]')).toBe('light');
  });
});

describe('first visit', () => {
  it.each([false, true])(
    'is dark with nothing saved, whatever the system prefers (light: %s)',
    (prefersLight) => {
      const matchMedia = vi.fn((query: string) => ({
        matches: prefersLight && query.includes('light'),
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      vi.stubGlobal('matchMedia', matchMedia);

      visit();

      expectTheme('dark');
      expect(matchMedia.mock.calls.flat().join()).not.toContain('prefers-color-scheme');
      expect(localStorage.length).toBe(0);
    },
  );

  it('opens light before the site script when light was chosen', () => {
    localStorage.setItem(THEME_KEY, 'light');

    openThemedPage();

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(themeColour()).toBe(LIGHT);
  });
});

describe('theme button', () => {
  it.each(routes.map((route) => [route.id, route] as const))(
    'on %s switches the theme, its colour and its name, and saves the choice',
    async (_id, route) => {
      const { user } = visit(route);

      await user.click(button());
      expectTheme('light');
      expect(localStorage.getItem(THEME_KEY)).toBe('light');

      await user.click(button());
      expectTheme('dark');
      expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    },
  );

  it.each(['{Enter}', ' '])('works with the key "%s" and keeps the focus', async (key) => {
    const { user } = visit();
    button().focus();

    await user.keyboard(key);

    expectTheme('light');
    expect(document.activeElement).toBe(button());
  });

  it('keeps the last of several changes', async () => {
    const { user } = visit();

    for (let change = 0; change < 7; change++) await user.click(button());

    expectTheme('light');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('keeps the choice on the next page and after a reload', async () => {
    const first = visit();
    await first.user.click(button());
    first.unmount();

    const second = visit(routes[1] as Route);
    expectTheme('light');
    await second.user.click(button());
    second.unmount();

    visit();
    expectTheme('dark');
  });

  it('draws the sun and the moon, one for each theme, chosen by the stylesheet', () => {
    visit();
    const drawings = [...button().querySelectorAll('svg')];

    expect(drawings.map((svg) => svg.querySelector('path')?.getAttribute('d'))).toEqual([
      iconPaths.light_mode,
      iconPaths.dark_mode,
    ]);
    const css = parseCss(readFileSync('src/layout/ThemeToggle.module.css', 'utf8'));
    expect(css.map((item) => [item.selector, item.value])).toEqual([
      ['.toDark', 'none'],
      [':root[data-theme="light"] .toLight', 'none'],
      [':root[data-theme="light"] .toDark', 'inline'],
    ]);
  });
});

describe('page restored from the back and forward cache', () => {
  it.each([
    ['dark', 'light'],
    ['light', 'dark'],
  ] as const)('goes from %s to the %s theme chosen elsewhere', (shown, saved) => {
    localStorage.setItem(THEME_KEY, shown);
    visit();
    localStorage.setItem(THEME_KEY, saved);

    restore(true);

    expectTheme(saved);
  });

  it('does not read the storage again on the first showing', () => {
    visit();
    localStorage.setItem(THEME_KEY, 'light');

    restore(false);

    expectTheme('dark');
  });

  it.each(['', 'LIGHT', 'blue'])('keeps its theme when "%s" is saved', async (value) => {
    const { user } = visit();
    await user.click(button());
    localStorage.setItem(THEME_KEY, value);

    restore(true);

    expectTheme('light');
  });

  it('keeps its theme when the storage cannot be read', async () => {
    const { user } = visit();
    await user.click(button());
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);

    restore(true);

    expect(read).toHaveBeenCalled();
    expectTheme('light');
  });

  it('is no longer watched once the site is gone', () => {
    const view = visit();
    view.unmount();
    localStorage.setItem(THEME_KEY, 'light');

    restore(true);

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});

// Simulated: the failures are mocks of the storage of jsdom.
describe('unavailable storage', () => {
  async function switchesBothWays(user: ReturnType<typeof userEvent.setup>) {
    expectTheme('dark');
    await user.click(button());
    expectTheme('light');
    await user.click(button());
    expectTheme('dark');
  }

  it('opens dark and switches when reaching the storage throws', async () => {
    const access = vi.fn(denied);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: access });

    const { user } = visit();
    expect(access).toHaveBeenCalled();
    access.mockClear();

    await switchesBothWays(user);
    expect(access).toHaveBeenCalled();
  });

  it('opens dark and switches when reading throws', async () => {
    localStorage.setItem(THEME_KEY, 'light');
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);

    const { user } = visit();

    expect(read).toHaveBeenCalled();
    await switchesBothWays(user);
  });

  it.each(['SecurityError', 'QuotaExceededError'])(
    'switches when writing throws %s',
    async (name) => {
      const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('refused', name);
      });

      const { user } = visit();

      await switchesBothWays(user);
      expect(write).toHaveBeenCalledTimes(2);
    },
  );

  it.each(['', 'LIGHT', ' light', 'blue', 'null'])(
    'opens dark and switches with the invalid saved value "%s"',
    async (value) => {
      localStorage.setItem(THEME_KEY, value);

      const { user } = visit();

      await switchesBothWays(user);
    },
  );
});
