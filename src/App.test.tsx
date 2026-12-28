import { existsSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { getContent } from './content';
import { appData, appIds } from './content/apps';
import { beltcrewPresentation, links } from './content/links';
import { slides } from './content/slides';
import type { SiteContent } from './content/types';
import { appPath, homePath, langs, type Route, routes } from './routes';

const route = (id: string) => routes.find((candidate) => candidate.id === id) as Route;
const page = (id: string, source: SiteContent = getContent(route(id).lang)) => (
  <App route={route(id)} content={source} buildYear={2030} />
);

const main = () => within(screen.getByRole('main'));
const hrefs = () =>
  main()
    .queryAllByRole('link')
    .map((link) => link.getAttribute('href'));

describe('App', () => {
  it.each([
    ['home', 'Transformo complexidade em software confiável.'],
    ['en-home', 'I turn complexity into reliable software.'],
    ['app-com-deus', 'Com Deus'],
    ['en-app-movimentos-de-amor', 'Movimentos de Amor'],
    ['app-glicemia-facil', 'Glicemia Fácil'],
    ['not-found', 'Página não encontrada'],
  ])('renders the heading of %s inside the main landmark', (id, heading) => {
    render(page(id));

    expect(main().getByRole('heading', { level: 1 }).textContent).toBe(heading);
  });

  it('renders markup characters in the content as plain text', () => {
    const content = getContent('pt-BR');
    const heading = '<img src=x> & "quotes"';
    render(page('home', { ...content, home: { ...content.home, heading, highlight: '&' } }));

    const found = screen.getByRole('heading', { level: 1 });
    expect(found.textContent).toBe(heading);
    expect(found.querySelector('img')).toBeNull();
    expect(found.querySelector('em')?.textContent).toBe('&');
  });
});

describe.each(langs)('Home page in %s', (lang) => {
  const content = getContent(lang);
  const id = lang === 'pt-BR' ? 'home' : 'en-home';

  it('has every section of the design, in order, each with a title', () => {
    render(page(id));
    const sections = [...screen.getByRole('main').querySelectorAll('section')];

    expect(sections.map((section) => section.id)).toEqual([
      'sobre',
      'apps',
      'opensource',
      'processo',
      'trajetoria',
      'stack',
      'contato',
    ]);
    for (const section of sections) {
      expect(within(section).getByRole('heading', { level: 2 }).textContent).not.toBe('');
    }
    expect(content.home.heading).toContain(content.home.highlight);
  });

  it('shows the metrics and the four steps of the trajectory', () => {
    render(page(id));
    const metrics = main().getByRole('list', { name: content.home.metricsLabel });

    expect(within(metrics).getAllByRole('listitem')).toHaveLength(3);
    for (const job of content.home.career.roles) {
      expect(main().getByRole('heading', { level: 3, name: job.company })).toBeDefined();
    }
    expect(content.home.career.roles.map((job) => job.company)).toEqual([
      'AI/R',
      'Intime Sistemas',
      'Full Cycle',
      'TOOQ Data Retail',
    ]);
  });

  it('leads to the detail page and to the store of each app, with distinct names', () => {
    render(page(id));

    for (const appId of appIds) {
      const name = content.apps[appId].heading;
      expect(
        main()
          .getByRole('link', { name: content.home.apps.detailsName(name) })
          .getAttribute('href'),
      ).toBe(appPath(lang, appId));
      expect(
        main()
          .getByRole('link', { name: content.home.apps.storeName(name) })
          .getAttribute('href'),
      ).toBe(appData[appId].playStoreUrl);
    }
  });

  it('links to BeltCrew, e-mail, LinkedIn and GitHub', () => {
    render(page(id));

    expect(hrefs()).toEqual(
      expect.arrayContaining([links.beltcrew, links.email, links.linkedin, links.github]),
    );
  });

  it('shows every slide of the presentation and moves between them', () => {
    render(page(id));
    const { deck } = content.home.openSource;
    const track = within(main().getByRole('list', { name: deck.title }));
    const previous = main().getByRole('button', { name: deck.previous }) as HTMLButtonElement;
    const next = main().getByRole('button', { name: deck.next }) as HTMLButtonElement;

    const images = track.getAllByRole('img');
    expect(slides.length).toBeGreaterThan(1);
    expect(images.map((image) => image.getAttribute('alt'))).toEqual(slides.map((s) => s.text));
    expect(slides.every((slide) => slide.src && slide.text)).toBe(true);
    expect(images.every((image) => image.getAttribute('lang') === 'pt-BR')).toBe(true);
    expect(previous.disabled).toBe(true);
    for (let step = 1; step < slides.length; step += 1) fireEvent.click(next);
    expect(main().getByText(deck.position(slides.length, slides.length))).toBeDefined();
    expect(next.disabled).toBe(true);
    fireEvent.click(previous);
    expect(main().getByText(deck.position(slides.length - 1, slides.length))).toBeDefined();
  });

  it('opens the BeltCrew presentation in a new tab and offers it for download', () => {
    render(page(id));
    const { presentationCta, downloadCta } = content.home.openSource;
    const view = main().getByRole('link', { name: presentationCta });
    const download = main().getByRole('link', { name: downloadCta });

    expect(view.getAttribute('href')).toBe(beltcrewPresentation);
    expect(view.getAttribute('target')).toBe('_blank');
    expect(view.getAttribute('rel')).toBe('noreferrer');
    expect(download.getAttribute('href')).toBe(beltcrewPresentation);
    expect(download.hasAttribute('download')).toBe(true);
    expect(existsSync(`public${beltcrewPresentation}`)).toBe(true);
  });
});

describe.each(langs)('app pages in %s', (lang) => {
  const content = getContent(lang);
  const prefix = lang === 'pt-BR' ? '' : 'en-';

  it.each(appIds)('show the real content of %s', (appId) => {
    render(page(`${prefix}app-${appId}`));
    const app = content.apps[appId];

    expect(
      main().getByRole('link', { name: content.appPage.storeButton }).getAttribute('href'),
    ).toBe(appData[appId].playStoreUrl);
    expect(main().getByRole('img', { name: app.icon.alt })).toBeDefined();
    for (const image of app.screenshots) {
      expect(main().getByRole('img', { name: image.alt }).getAttribute('src')).toBe(image.src);
    }
    for (const feature of app.features) {
      expect(main().getByRole('heading', { level: 3, name: feature.title })).toBeDefined();
    }
    for (const link of app.legalLinks) {
      expect(main().getByRole('link', { name: link.label }).getAttribute('href')).toBe(link.href);
    }
    expect(hrefs()).toContain(`${homePath(lang)}#apps`);
  });

  it.each(appIds)('warn about medical guidance only when %s is a health app', (appId) => {
    render(page(`${prefix}app-${appId}`));
    const notice = main().queryByRole('complementary', { name: content.appPage.noticeTitle });

    expect(notice !== null).toBe(appData[appId].healthRelated);
    for (const warning of content.apps[appId].warnings ?? []) {
      expect(notice?.textContent).toContain(warning);
    }
  });

  it('credits the Bible text shown in the screenshots of Com Deus', () => {
    render(page(`${prefix}app-com-deus`));

    expect(main().getByText(/Biblica® Open Nova Bíblia Viva™.*CC BY-SA 4\.0/)).toBeDefined();
    cleanup();
    render(page(`${prefix}app-glicemia-facil`));
    expect(main().queryByText(/Biblica/)).toBeNull();
  });
});

describe('app content', () => {
  it.each(langs)('is complete in %s', (lang) => {
    const { apps } = getContent(lang);

    expect(appIds.filter((id) => appData[id].healthRelated)).toEqual([
      'movimentos-de-amor',
      'glicemia-facil',
    ]);
    for (const id of appIds) {
      const app = apps[id];
      expect(app.screenshots).toHaveLength(4);
      for (const image of [app.icon, ...app.screenshots]) {
        expect(image.src).toMatch(/\.webp$/);
        expect(image.alt).toBeTruthy();
      }
      expect((app.warnings?.length ?? 0) > 0).toBe(appData[id].healthRelated);
      expect(app.legalLinks.some((link) => link.kind === 'privacy')).toBe(true);
      expect(appData[id].playStoreUrl).toMatch(
        /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.[a-z]+\.app$/,
      );
    }
  });

  // Claims of the mockup that the owner of the site did not confirm.
  it.each(langs)('makes none of the omitted claims in %s', (lang) => {
    const text = JSON.stringify(getContent(lang), (key, value) => (key === 'src' ? '' : value));

    expect(text).not.toMatch(
      /offline|sem internet|without internet|anúncio|\bads?\b|premium|gratuito|\bfree\b|alta disponibilidade|high availability|arquitetura do app|em breve|coming soon/i,
    );
  });
});

describe('not found page', () => {
  it('offers a way back to the Home page of both languages', () => {
    render(page('not-found'));
    const content = getContent('pt-BR');

    const back = main().getByRole('link', { name: content.notFound.homeLink });
    expect(back.getAttribute('href')).toBe('/');
    const english = main().getByRole('link', {
      name: content.notFound.otherLanguage?.homeLink as string,
    });
    expect(english.getAttribute('href')).toBe('/en/');
    expect(english.parentElement?.getAttribute('lang')).toBe('en');
  });
});
