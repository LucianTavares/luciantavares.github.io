import { describe, expect, it } from 'vitest';
import { getContent } from './content';
import { renderHead } from './head';
import { type Route, routes } from './routes';

const content = getContent('pt-BR');

function head(route: Route, source = content) {
  return new DOMParser().parseFromString(`<head>${renderHead(route, source)}</head>`, 'text/html');
}

const description = (document: Document) =>
  document.querySelector('meta[name="description"]')?.getAttribute('content');

describe('renderHead', () => {
  it('keeps the title and description of the currently published Home page', () => {
    const document = head(routes[0] as Route);

    // Expected values copied from the site on `main`.
    expect(document.title).toBe('Lucian Tavares | Backend Engineer');
    expect(description(document)).toBe(
      'Lucian Tavares, Backend Engineer especializado em Node.js, TypeScript, sistemas distribuídos e AWS.',
    );
  });

  it('gives each addressable route its own title, description and absolute canonical', () => {
    const addressable = routes.filter((route) => route.path !== null);
    const documents = addressable.map((route) => head(route));

    expect(new Set(documents.map((document) => document.title)).size).toBe(addressable.length);
    expect(new Set(documents.map(description)).size).toBe(addressable.length);
    expect(
      documents.map((document) =>
        document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ),
    ).toEqual(addressable.map((route) => `https://luciantavares.github.io${route.path}`));
    for (const document of documents) {
      expect(document.querySelector('meta[name="robots"]')).toBeNull();
    }
  });

  it('marks the not found page as noindex, without canonical', () => {
    const document = head(routes.at(-1) as Route);

    expect(document.title).toBe(content.notFound.title);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('escapes special characters', () => {
    const text = `</title><script>x()</script> "double" 'single' & <b>`;
    const document = head(routes[0] as Route, {
      ...content,
      home: { heading: 'x', title: text, description: text },
    });

    expect(document.title).toBe(text);
    expect(description(document)).toBe(text);
    expect(document.querySelector('script, b')).toBeNull();
  });
});
