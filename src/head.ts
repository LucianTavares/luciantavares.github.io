// Also imported by the Node build scripts: type-only imports or explicit `.ts` extensions.
import { appData } from './content/apps.ts';
import { links } from './content/links.ts';
import type { PageContent, SiteContent } from './content/types.ts';
import { addressIn, defaultLang, langs, type Route } from './routes.ts';

export const SITE_ORIGIN = 'https://luciantavares.github.io';

const SITE_NAME = 'Lucian Tavares';

/** Open Graph writes locales with an underscore. */
const LOCALES = { 'pt-BR': 'pt_BR', en: 'en_US' } as const;

export function pageContent(route: Route, content: SiteContent): PageContent {
  switch (route.page.kind) {
    case 'home':
      return content.home;
    case 'app':
      return content.apps[route.page.appId];
    case 'not-found':
      return content.notFound;
  }
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Absolute addresses of a page in every language, and the default one. */
export function alternates(route: Route): { hrefLang: string; href: string }[] {
  return [
    ...langs.map((lang) => ({ hrefLang: lang, href: SITE_ORIGIN + addressIn(route, lang) })),
    { hrefLang: 'x-default', href: SITE_ORIGIN + addressIn(route, defaultLang) },
  ];
}

/** Preview image shown when the address is shared, published from `public/og/`. */
export const previewImage = (route: Route) =>
  `${SITE_ORIGIN}/og/${route.page.kind === 'app' ? route.page.appId : 'home'}.png`;

function structuredData(route: Route, content: SiteContent, url: string): object {
  const person = {
    '@type': 'Person',
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    jobTitle: 'Backend Engineer',
    sameAs: [links.linkedin, links.github],
  };
  if (route.page.kind !== 'app') {
    return { '@context': 'https://schema.org', ...person, description: content.home.description };
  }
  const app = content.apps[route.page.appId];
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: app.heading,
    description: app.description,
    operatingSystem: 'Android',
    url,
    installUrl: appData[route.page.appId].playStoreUrl,
    author: person,
  };
}

const meta = (key: 'name' | 'property', name: string, value: string) =>
  `<meta ${key}="${name}" content="${escapeHtml(value)}" />`;

/** Per route `<head>` tags. Pages without a public address are not indexed and have no canonical. */
export function renderHead(route: Route, content: SiteContent): string {
  const { title, description } = pageContent(route, content);
  const basic = [`<title>${escapeHtml(title)}</title>`, meta('name', 'description', description)];
  if (route.path === null) {
    return [...basic, meta('name', 'robots', 'noindex')].join('\n    ');
  }
  const url = SITE_ORIGIN + route.path;
  const imageAlt = pageContent(route, content).heading;
  // "<" is escaped so that no text can close the script element.
  const data = JSON.stringify(structuredData(route, content, url)).replaceAll('<', '\\u003c');
  return [
    ...basic,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    ...alternates(route).map(
      ({ hrefLang, href }) =>
        `<link rel="alternate" hreflang="${hrefLang}" href="${escapeHtml(href)}" />`,
    ),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', LOCALES[route.lang]),
    ...langs
      .filter((lang) => lang !== route.lang)
      .map((lang) => meta('property', 'og:locale:alternate', LOCALES[lang])),
    meta('property', 'og:image', previewImage(route)),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${data}</script>`,
  ].join('\n    ');
}
