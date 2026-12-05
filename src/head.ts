import type { PageContent, SiteContent } from './content/types.ts';
import type { Route } from './routes.ts';

export const SITE_ORIGIN = 'https://luciantavares.github.io';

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

/** Per route `<head>` tags. Pages without a public address are not indexed and have no canonical. */
export function renderHead(route: Route, content: SiteContent): string {
  const { title, description } = pageContent(route, content);
  const address =
    route.path === null
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="${escapeHtml(SITE_ORIGIN + route.path)}" />`;
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    address,
  ].join('\n    ');
}
