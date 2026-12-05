// Single route table (ADR 001). Also imported by the Node build scripts, so it must stay
// plain TypeScript with type-only imports or explicit `.ts` extensions.
import type { AppId } from './content/apps.ts';

export type Lang = 'pt-BR';

export type Page = { kind: 'home' } | { kind: 'app'; appId: AppId } | { kind: 'not-found' };

export type Route = {
  id: string;
  lang: Lang;
  /** Public address, always with a trailing slash. `null` for the page served on unknown addresses. */
  path: string | null;
  /** Output file, relative to the artifact root. */
  file: string;
  page: Page;
};

function appRoute(appId: AppId): Route {
  return {
    id: `app-${appId}`,
    lang: 'pt-BR',
    path: `/apps/${appId}/`,
    file: `apps/${appId}/index.html`,
    page: { kind: 'app', appId },
  };
}

export const notFoundRoute: Route = {
  id: 'not-found',
  lang: 'pt-BR',
  path: null,
  file: '404.html',
  page: { kind: 'not-found' },
};

export const routes: readonly Route[] = [
  { id: 'home', lang: 'pt-BR', path: '/', file: 'index.html', page: { kind: 'home' } },
  appRoute('com-deus'),
  appRoute('movimentos-de-amor'),
  appRoute('glicemia-facil'),
  notFoundRoute,
];

/** Addresses owned by other repositories (legal pages). No route may use them. */
export const legalPaths: readonly string[] = [
  '/com-deus-legal/',
  '/movimentos-de-amor-legal/',
  '/glicemia-facil-legal/',
];

export function findRouteById(id: string): Route | undefined {
  return routes.find((route) => route.id === id);
}

/** Used only in development, where the HTML carries no route identifier. */
export function findRouteByPath(pathname: string): Route {
  const path = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  return routes.find((route) => route.path === path) ?? notFoundRoute;
}
