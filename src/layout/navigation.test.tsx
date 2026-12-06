// Simulated evidence (jsdom): markup, roles and focus order. Fixed header, anchors under it and
// layout widths are only proven in a real browser.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { getContent } from '../content';
import { appData, appIds } from '../content/apps';
import { links } from '../content/links';
import type { SiteContent } from '../content/types';
import { renderHead } from '../head';
import { legalPaths, type Route, routes } from '../routes';
import { applyHeaderStyles } from '../test/header-styles';
import { renderOnServer } from '../test/server-render';

const content = getContent('pt-BR');
const home = routes[0] as Route;
const byId = routes.map((route) => [route.id, route] as const);

// Styles applied by hand and a theme chosen by a test must not reach the next one.
afterEach(() => {
  document.head.replaceChildren();
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

/** The delivered markup of a route, before any script runs. */
const delivered = async (route: Route) => parse((await renderOnServer(route)).html);

const anchors = (root: ParentNode) =>
  [...root.querySelectorAll('a')].map((anchor) => [
    anchor.textContent,
    anchor.getAttribute('href'),
  ]);

describe('header', () => {
  it.each(byId)(
    'of %s has the brand and the five sections, in the delivered HTML',
    async (_id, route) => {
      const document = await delivered(route);

      expect(anchors(document.querySelector('header') as Element)).toEqual([
        ['LT / engenharia', '/'],
        ['Sobre', '/#sobre'],
        ['Apps', '/#apps'],
        ['Open Source', '/#opensource'],
        ['Trajetória', '/#trajetoria'],
        ['Contato', '/#contato'],
      ]);
    },
  );

  it('points only to sections that exist on the Home page', async () => {
    const document = await delivered(home);
    const targets = [...document.querySelectorAll('nav a')].map((anchor) =>
      anchor.getAttribute('href'),
    );

    expect(targets).toHaveLength(5);
    for (const target of targets) {
      expect(document.querySelectorAll(`main section${target?.slice(1)}`)).toHaveLength(1);
    }
  });

  it('shows no language selector and no control without a function', async () => {
    const document = await delivered(home);
    const header = document.querySelector('header') as Element;

    expect(header.querySelector('button, select, input')).toBeNull();
    expect(header.textContent).not.toMatch(/\b(PT|EN)\b/);
    expect(document.querySelector('a[href^="/en"]')).toBeNull();
  });
});

describe('page frame', () => {
  it.each(byId)('of %s has one of each landmark and one main heading', (_id, route) => {
    render(<App route={route} content={content} buildYear={2030} />);

    expect(screen.getAllByRole('banner')).toHaveLength(1);
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeDefined();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it.each(byId)('of %s lets the keyboard skip to the content first', async (_id, route) => {
    render(<App route={route} content={content} buildYear={2030} />);

    await userEvent.tab();

    const skip = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(document.activeElement).toBe(skip);
    const target = document.querySelector(skip.getAttribute('href') as string);
    expect(target).toBe(screen.getByRole('main'));
    expect(target?.getAttribute('tabindex')).toBe('-1');
  });

  it('follows the reading order with the keyboard: skip link, brand, sections and theme', async () => {
    applyHeaderStyles('desktop');
    render(<App route={home} content={content} buildYear={2030} />);
    const visited: (string | null)[] = [];

    for (let step = 0; step < 8; step++) {
      await userEvent.tab();
      const element = document.activeElement;
      visited.push(element?.getAttribute('href') ?? element?.getAttribute('aria-label') ?? null);
    }

    expect(visited).toEqual([
      '#conteudo',
      '/',
      '/#sobre',
      '/#apps',
      '/#opensource',
      '/#trajetoria',
      '/#contato',
      'Ativar tema claro',
    ]);
  });

  it('has the two texts of the footer', () => {
    render(<App route={home} content={content} buildYear={2030} />);
    const footer = within(screen.getByRole('contentinfo'));

    expect(footer.getByText('LT / engenharia · Santa Catarina, Brasil')).toBeDefined();
    expect(footer.getByText(`© ${new Date().getFullYear()} Lucian Tavares`)).toBeDefined();
  });
});

describe('links', () => {
  const profile = /mailto:|linkedin\.com|github\.com/i;
  const accepted: readonly string[] = Object.values(links);

  /** Addresses that break AC5 or AC16. */
  function wrongLinks(root: ParentNode): string[] {
    return [...root.querySelectorAll('a, area')]
      .map((anchor) => anchor.getAttribute('href') ?? '')
      .filter(
        (href) =>
          href.trim() === '' ||
          href.trim().endsWith('#') ||
          legalPaths.some((path) => href.includes(path)) ||
          (profile.test(href) && !accepted.includes(href)),
      );
  }

  it('has exactly the confirmed e-mail and profile addresses in their source', () => {
    expect(links).toEqual({
      email: 'mailto:lucian.sistemas.sc@gmail.com',
      linkedin: 'https://linkedin.com/in/lucian-silva',
      github: 'https://github.com/LucianTavares',
    });
  });

  it.each(byId)('of %s are all real and none is a wrong profile', async (_id, route) => {
    const document = await delivered(route);

    // The page has links to check: the result does not come from their absence.
    expect(document.querySelectorAll('a').length).toBeGreaterThanOrEqual(7);
    expect(wrongLinks(document)).toEqual([]);
  });

  // The skeleton renders no e-mail or profile link yet: this proves the check would catch one.
  it.each([
    '',
    '#',
    '/#',
    'mailto:someone@example.com',
    'https://www.linkedin.com/in/lucian-silva',
    'https://linkedin.com/in/someone',
    'https://github.com/someone',
    '/com-deus-legal/',
  ])('are checked by a rule that rejects "%s"', (href) => {
    expect(wrongLinks(parse(`<a href="${href}">x</a>`))).toEqual([href]);
  });

  it('are checked by a rule that accepts the confirmed addresses', () => {
    const markup = accepted.map((href) => `<a href="${href}">x</a>`).join('');

    expect(wrongLinks(parse(markup))).toEqual([]);
  });
});

describe('texts come only from the content of the language', () => {
  const MARK = '§';
  const marked = (value: string) => `${MARK}${value}${MARK}`;

  /** A dictionary in which every text carries a mark. */
  function mark(value: unknown): unknown {
    if (typeof value === 'string') return marked(value);
    if (typeof value === 'function') {
      return (...args: unknown[]) => mark((value as (...all: unknown[]) => unknown)(...args));
    }
    if (Array.isArray(value)) return value.map(mark);
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mark(item)]));
    }
    return value;
  }

  const fake = mark(content) as SiteContent;

  const TEXT_ATTRIBUTES = [
    'alt',
    'title',
    'placeholder',
    'aria-label',
    'aria-description',
    'aria-roledescription',
    'aria-valuetext',
    'content',
  ];

  /** Visible and accessibility texts that did not come from the dictionary. */
  function unmarked(root: Element): string[] {
    const texts: string[] = [];
    const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? '');
    for (const element of [root, ...root.querySelectorAll('*')]) {
      for (const name of TEXT_ATTRIBUTES) {
        // Instructions to crawlers are not text.
        if (element.matches('meta[name="robots"]')) continue;
        const value = element.getAttribute(name);
        if (value !== null) texts.push(value);
      }
    }
    return texts
      .map((text) => text.trim())
      .filter((text) => text !== '' && !(text.startsWith(MARK) && text.endsWith(MARK)));
  }

  it.each(byId)('on %s, on screen and in the head', (_id, route) => {
    const { container } = render(<App route={route} content={fake} buildYear={2030} />);
    const head = parse(`<head>${renderHead(route, fake)}</head>`);

    expect(container.textContent).toContain(MARK);
    expect(unmarked(container)).toEqual([]);
    expect(unmarked(head.head)).toEqual([]);
  });

  it.each(byId)('on %s, with the menu open', async (_id, route) => {
    const { container } = render(<App route={route} content={fake} buildYear={2030} />);
    const button = screen.getByRole('button', { name: marked('Menu') });

    await userEvent.click(button);

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(unmarked(container)).toEqual([]);
  });

  it.each(byId)('on %s, with the theme button in both states', async (_id, route) => {
    const { container } = render(<App route={route} content={fake} buildYear={2030} />);

    for (const [shown, next] of [
      ['Ativar tema claro', 'Ativar tema escuro'],
      ['Ativar tema escuro', 'Ativar tema claro'],
    ] as const) {
      const button = screen.getByRole('button', { name: marked(shown) });
      expect(unmarked(container)).toEqual([]);
      await userEvent.click(button);
      expect(button.getAttribute('aria-label')).toBe(marked(next));
    }
  });

  it('detects a text or a text attribute written outside the dictionary', () => {
    const document = parse(
      `<p>fixed</p><img alt="also fixed"><nav aria-label="label">${marked('x')}</nav>`,
    );

    expect(unmarked(document.body)).toEqual(['fixed', 'also fixed', 'label']);
  });
});

describe('app data', () => {
  it('covers the three apps and leaves out what is not confirmed', () => {
    for (const id of appIds) {
      expect(appData[id]).toEqual({ accentToken: `--color-app-${id}` });
      expect(Object.keys(content.apps[id]).sort()).toEqual(['description', 'heading', 'title']);
    }
  });
});
