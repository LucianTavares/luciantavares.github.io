// `sitemap.xml` and `robots.txt`, generated from the route table (ADR 001).
import { alternates, escapeHtml, SITE_ORIGIN } from '../src/head.ts';
import { routes } from '../src/routes.ts';

export function sitemap(): string {
  const urls = routes
    .filter((route) => route.path !== null)
    .map((route) => {
      const links = alternates(route).map(
        ({ hrefLang, href }) =>
          `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeHtml(href)}" />`,
      );
      return [
        '  <url>',
        `    <loc>${escapeHtml(SITE_ORIGIN + route.path)}</loc>`,
        ...links,
        '  </url>',
      ].join('\n');
    });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;

export const seoFiles = () => [
  { file: 'sitemap.xml', content: sitemap() },
  { file: 'robots.txt', content: robots() },
];
