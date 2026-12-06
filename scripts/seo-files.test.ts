import { describe, expect, it } from 'vitest';
import { routes } from '../src/routes.ts';
import { robots, sitemap } from './seo-files.ts';

describe('sitemap', () => {
  const document = new DOMParser().parseFromString(sitemap(), 'text/xml');

  it('lists every addressable page once, and no other', () => {
    expect(document.querySelector('parsererror')).toBeNull();
    expect([...document.querySelectorAll('loc')].map((node) => node.textContent)).toEqual(
      routes
        .filter((route) => route.path !== null)
        .map((route) => `https://luciantavares.github.io${route.path}`),
    );
  });

  it('names the versions of each page in every language', () => {
    for (const url of document.querySelectorAll('url')) {
      const languages = [...url.getElementsByTagName('xhtml:link')].map((link) =>
        link.getAttribute('hreflang'),
      );
      expect(languages).toEqual(['pt-BR', 'en', 'x-default']);
    }
  });
});

describe('robots', () => {
  it('lets everything be read and points to the sitemap', () => {
    expect(robots()).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://luciantavares.github.io/sitemap.xml\n',
    );
  });
});
