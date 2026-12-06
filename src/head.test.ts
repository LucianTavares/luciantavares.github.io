import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from './content';
import { previewImage, renderHead, SITE_ORIGIN } from './head';
import { findRouteById, type Route, routes } from './routes';

const route = (id: string) => findRouteById(id) as Route;

function head(page: Route, source = getContent(page.lang)) {
  return new DOMParser().parseFromString(`<head>${renderHead(page, source)}</head>`, 'text/html');
}

const meta = (document: Document, name: string) =>
  document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content');

const structuredData = (document: Document) =>
  JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? '');

const addressable = routes.filter((page) => page.path !== null);

describe('renderHead', () => {
  it('keeps the title and description of the previously published Home page', () => {
    const document = head(route('home'));

    expect(document.title).toBe('Lucian Tavares | Backend Engineer');
    expect(meta(document, 'description')).toBe(
      'Lucian Tavares, Backend Engineer especializado em Node.js, TypeScript, sistemas distribuídos e AWS.',
    );
  });

  it.each(['pt-BR', 'en'] as const)(
    'gives each page in %s its own title and description',
    (lang) => {
      const documents = addressable.filter((page) => page.lang === lang).map((page) => head(page));

      expect(new Set(documents.map((document) => document.title)).size).toBe(documents.length);
      expect(new Set(documents.map((document) => meta(document, 'description'))).size).toBe(
        documents.length,
      );
    },
  );

  it.each(addressable.map((page) => [page.id, page] as const))(
    'describes %s to search engines and to who shares it',
    (_id, page) => {
      const document = head(page);
      const url = SITE_ORIGIN + page.path;

      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(url);
      expect(meta(document, 'robots')).toBeUndefined();
      const alternates = Object.fromEntries(
        [...document.querySelectorAll('link[rel="alternate"]')].map((link) => [
          link.getAttribute('hreflang'),
          link.getAttribute('href'),
        ]),
      );
      expect(Object.keys(alternates)).toEqual(['pt-BR', 'en', 'x-default']);
      expect(alternates[page.lang]).toBe(url);
      expect(alternates['x-default']).toBe(alternates['pt-BR']);
      expect(meta(document, 'og:title')).toBe(document.title);
      expect(meta(document, 'og:description')).toBe(meta(document, 'description'));
      expect(meta(document, 'og:url')).toBe(url);
      expect(meta(document, 'og:locale')).toBe(page.lang === 'en' ? 'en_US' : 'pt_BR');
      expect(meta(document, 'twitter:card')).toBe('summary_large_image');
      expect(meta(document, 'og:image')).toBe(previewImage(page));
      expect(structuredData(document)['@type']).toBe(
        page.page.kind === 'app' ? 'MobileApplication' : 'Person',
      );
    },
  );

  it.each(addressable.map((page) => [page.id, page] as const))(
    'publishes a 1200 by 630 preview image for %s',
    (_id, page) => {
      const file = `public${previewImage(page).slice(SITE_ORIGIN.length)}`;

      expect(existsSync(file)).toBe(true);
      const header = readFileSync(file);
      expect([header.readUInt32BE(16), header.readUInt32BE(20)]).toEqual([1200, 630]);
    },
  );

  it('marks the not found page as noindex, without canonical or sharing tags', () => {
    const document = head(route('not-found'));

    expect(document.title).toBe(getContent('pt-BR').notFound.title);
    expect(meta(document, 'robots')).toBe('noindex');
    expect(document.querySelector('link, script, meta[property]')).toBeNull();
  });

  it('escapes special characters, in tags and in structured data', () => {
    const content = getContent('pt-BR');
    const text = `</title></script><script>x()</script> "double" 'single' & <b>`;
    const document = head(route('app-com-deus'), {
      ...content,
      apps: {
        ...content.apps,
        'com-deus': { ...content.apps['com-deus'], title: text, description: text },
      },
    });

    expect(document.title).toBe(text);
    expect(meta(document, 'description')).toBe(text);
    expect(structuredData(document).description).toBe(text);
    expect(document.querySelectorAll('script, b')).toHaveLength(1);
  });
});
