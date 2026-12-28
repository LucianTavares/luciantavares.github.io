// Simulated evidence (jsdom): markup, roles and focus order. Fixed header, anchors under it and
// layout widths are only proven in a real browser.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { getContent } from '../content';
import { bibleLinks, links, linkText } from '../content/links';
import { slides } from '../content/slides';
import type { SiteContent } from '../content/types';
import { renderHead } from '../head';
import { addressIn, homePath, langs, legalPaths, type Route, routes } from '../routes';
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
    'of %s has the brand, the five sections and the other language, in the delivered HTML',
    async (_id, route) => {
      const document = await delivered(route);
      const { brand, sections, languageSwitch } = getContent(route.lang);
      const base = homePath(route.lang);

      expect(anchors(document.querySelector('header') as Element)).toEqual([
        [brand, base],
        [sections.sobre, `${base}#sobre`],
        [sections.apps, `${base}#apps`],
        [sections.opensource, `${base}#opensource`],
        [sections.trajetoria, `${base}#trajetoria`],
        [sections.contato, `${base}#contato`],
        [languageSwitch.label, addressIn(route, languageSwitch.lang)],
      ]);
    },
  );

  it.each(byId)('of %s names the other language in that language', async (_id, route) => {
    const document = await delivered(route);
    const { languageSwitch } = getContent(route.lang);
    const link = document.querySelector('header a[hreflang]');

    expect(link?.getAttribute('hreflang')).toBe(languageSwitch.lang);
    expect(link?.getAttribute('lang')).toBe(languageSwitch.lang);
    // The accessible name contains the visible text.
    expect(link?.getAttribute('aria-label')).toMatch(new RegExp(`^${languageSwitch.label}: `));
    expect(languageSwitch.lang).not.toBe(route.lang);
  });

  it.each(langs)('points only to sections that exist on the Home page in %s', async (lang) => {
    const document = await delivered(routes.find((r) => r.path === homePath(lang)) as Route);
    const targets = [...document.querySelectorAll('nav a')].map((anchor) =>
      anchor.getAttribute('href'),
    );

    expect(targets).toHaveLength(5);
    for (const target of targets) {
      expect(
        document.querySelectorAll(`main section${target?.slice(target.indexOf('#'))}`),
      ).toHaveLength(1);
    }
  });

  it('delivers no control that would not work without the script', async () => {
    const document = await delivered(home);

    expect(document.querySelector('header button, header select, header input')).toBeNull();
  });
});

const pageFooters = () =>
  [...document.querySelectorAll('footer')].filter((footer) => !footer.closest('article, section'));

describe('page frame', () => {
  it.each(byId)('of %s has one of each landmark and one main heading', (_id, route) => {
    const own = getContent(route.lang);
    render(<App route={route} content={own} buildYear={2030} />);

    expect(screen.getAllByRole('banner')).toHaveLength(1);
    expect(screen.getAllByRole('main')).toHaveLength(1);
    // The footers of the cards belong to their articles: only one is the footer of the page.
    expect(pageFooters()).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: own.navigationLabel })).toBeDefined();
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

  it('follows the reading order with the keyboard: skip link, brand, sections and controls', async () => {
    applyHeaderStyles('desktop');
    render(<App route={home} content={content} buildYear={2030} />);
    const visited: (string | null)[] = [];

    for (let step = 0; step < 9; step++) {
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
      '/en/',
      'Ativar tema claro',
    ]);
  });

  it('has the two texts of the footer', () => {
    render(<App route={home} content={content} buildYear={2030} />);
    const footer = within(pageFooters()[0] as HTMLElement);

    expect(footer.getByText('LT / engenharia · Santa Catarina, Brasil')).toBeDefined();
    expect(footer.getByText(`© ${new Date().getFullYear()} Lucian Tavares`)).toBeDefined();
  });
});

describe('links', () => {
  const profile = /mailto:|linkedin\.com|github\.com/i;
  const accepted: readonly string[] = Object.values(links);
  /** Legal pages that exist, as written in the content of the apps. */
  const legal = langs.flatMap((lang) =>
    Object.values(getContent(lang).apps).flatMap((app) => app.legalLinks.map((link) => link.href)),
  );

  /** Addresses that break AC5 or AC16. */
  function wrongLinks(root: ParentNode): string[] {
    return [...root.querySelectorAll('a, area')]
      .map((anchor) => anchor.getAttribute('href') ?? '')
      .filter(
        (href) =>
          href.trim() === '' ||
          href.trim().endsWith('#') ||
          (legalPaths.some((path) => href.includes(path)) && !legal.includes(href)) ||
          (profile.test(href) && !accepted.includes(href)),
      );
  }

  it('has exactly the confirmed e-mail and profile addresses in their source', () => {
    expect(links).toEqual({
      email: 'mailto:lucian.sistemas.sc@gmail.com',
      linkedin: 'https://linkedin.com/in/lucian-silva',
      github: 'https://github.com/LucianTavares',
      beltcrew: 'https://github.com/LucianTavares/beltcrew',
    });
  });

  it('has the legal pages confirmed for the apps, and no other', () => {
    expect([...new Set(legal)].sort()).toEqual([
      '/com-deus-legal/',
      '/glicemia-facil-legal/',
      '/glicemia-facil-legal/exclusao-de-conta.html',
      '/glicemia-facil-legal/exclusao-de-dados.html',
      '/movimentos-de-amor-legal/',
      '/movimentos-de-amor-legal/en/',
      '/movimentos-de-amor-legal/exclusao-de-dados.html',
    ]);
  });

  it.each(byId)('of %s are all real and none is a wrong profile', async (_id, route) => {
    const document = await delivered(route);

    // The page has links to check: the result does not come from their absence.
    expect(document.querySelectorAll('a').length).toBeGreaterThanOrEqual(7);
    expect(wrongLinks(document)).toEqual([]);
  });

  // Proves the check above would catch a wrong address.
  it.each([
    '',
    '#',
    '/#',
    'mailto:someone@example.com',
    'https://www.linkedin.com/in/lucian-silva',
    'https://linkedin.com/in/someone',
    'https://github.com/someone',
    '/com-deus-legal/unknown.html',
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

  /** Values that are identifiers or addresses, not texts. */
  const NOT_TEXT = ['lang', 'hrefLang', 'kind', 'href', 'src'];

  /** A dictionary in which every text carries a mark. */
  function mark(value: unknown): unknown {
    if (typeof value === 'string') return marked(value);
    if (typeof value === 'function') {
      return (...args: unknown[]) => mark((value as (...all: unknown[]) => unknown)(...args));
    }
    if (Array.isArray(value)) return value.map(mark);
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          NOT_TEXT.includes(key) ? item : mark(item),
        ]),
      );
    }
    return value;
  }

  function fakeContent(route: Route): SiteContent {
    const fake = mark(getContent(route.lang)) as SiteContent;
    // The highlighted part has to stay inside the heading.
    return { ...fake, home: { ...fake.home, highlight: fake.home.heading } };
  }

  /** Addresses written on screen, the numbering of the lists and the texts of the slides. */
  const NOT_FROM_THE_DICTIONARY = [
    ...Object.values(links).map(linkText),
    ...Object.values(bibleLinks),
    ...['01', '02', '03', '04', '05'],
    // Taken from the PDF of the presentation, which only exists in Portuguese.
    ...slides.map((slide) => slide.text),
  ];

  /** Tags of the head whose content is not a text of the language. */
  const NOT_TEXT_TAGS = [
    'meta[name="robots"]',
    'meta[name="twitter:card"]',
    ...['type', 'site_name', 'url', 'locale', 'locale:alternate', 'image', 'image:width'].map(
      (name) => `meta[property="og:${name}"]`,
    ),
    'meta[property="og:image:height"]',
  ].join(', ');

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
    while (walker.nextNode()) {
      // Structured data repeats the dictionary inside JSON, audited in src/head.test.ts.
      if (walker.currentNode.parentElement?.localName === 'script') continue;
      texts.push(walker.currentNode.textContent ?? '');
    }
    for (const element of [root, ...root.querySelectorAll('*')]) {
      if (element.matches(NOT_TEXT_TAGS)) continue;
      for (const name of TEXT_ATTRIBUTES) {
        // The alternative of a decorative image is empty on purpose.
        const value = element.getAttribute(name);
        if (value !== null) texts.push(value);
      }
    }
    return texts
      .map((text) => text.trim())
      .filter(
        (text) =>
          text !== '' &&
          !NOT_FROM_THE_DICTIONARY.includes(text) &&
          !(text.startsWith(MARK) && text.endsWith(MARK)),
      );
  }

  it.each(byId)('on %s, on screen and in the head', (_id, route) => {
    const fake = fakeContent(route);
    const { container } = render(<App route={route} content={fake} buildYear={2030} />);
    const head = parse(`<head>${renderHead(route, fake)}</head>`);

    expect(container.textContent).toContain(MARK);
    expect(unmarked(container)).toEqual([]);
    expect(unmarked(head.head)).toEqual([]);
  });

  it.each(byId)('on %s, with the menu open', async (_id, route) => {
    const { container } = render(
      <App route={route} content={fakeContent(route)} buildYear={2030} />,
    );
    const button = screen.getByRole('button', { name: marked('Menu') });

    await userEvent.click(button);

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(unmarked(container)).toEqual([]);
  });

  it.each(byId)('on %s, with the theme button in both states', async (_id, route) => {
    const { container } = render(
      <App route={route} content={fakeContent(route)} buildYear={2030} />,
    );
    const { light, dark } = getContent(route.lang).themeLabels;

    for (const [shown, next] of [
      [light, dark],
      [dark, light],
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
