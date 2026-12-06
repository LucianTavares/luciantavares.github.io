// Single route table (ADR 001). Also imported by the Node build scripts, so it must stay
// plain TypeScript with type-only imports or explicit `.ts` extensions.
import { type AppId, appIds } from './content/apps.ts';

/** Portuguese is served from the root and English under "/en/" (ADR 003). */
export const langs = ['pt-BR', 'en'] as const;

export type Lang = (typeof langs)[number];

export const defaultLang: Lang = 'pt-BR';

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

export const homePath = (lang: Lang) => (lang === defaultLang ? '/' : `/${lang}/`);

export const appPath = (lang: Lang, appId: AppId) => `${homePath(lang)}apps/${appId}/`;

function route(lang: Lang, id: string, path: string, page: Page): Route {
  const prefix = lang === defaultLang ? '' : `${lang}-`;
  return { id: `${prefix}${id}`, lang, path, file: `${path.slice(1)}index.html`, page };
}

function languageRoutes(lang: Lang): Route[] {
  return [
    route(lang, 'home', homePath(lang), { kind: 'home' }),
    ...appIds.map((appId) =>
      route(lang, `app-${appId}`, appPath(lang, appId), { kind: 'app', appId }),
    ),
  ];
}

/** GitHub Pages serves a single page for unknown addresses: it is the Portuguese one. */
export const notFoundRoute: Route = {
  id: 'not-found',
  lang: defaultLang,
  path: null,
  file: '404.html',
  page: { kind: 'not-found' },
};

export const routes: readonly Route[] = [...langs.flatMap(languageRoutes), notFoundRoute];

/** Addresses owned by other repositories (legal pages). No route may use them. */
export const legalPaths: readonly string[] = [
  '/com-deus-legal/',
  '/movimentos-de-amor-legal/',
  '/glicemia-facil-legal/',
];

export function findRouteById(id: string): Route | undefined {
  return routes.find((candidate) => candidate.id === id);
}

/** Used only in development, where the HTML carries no route identifier. */
export function findRouteByPath(pathname: string): Route {
  const path = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  return routes.find((candidate) => candidate.path === path) ?? notFoundRoute;
}

/** Address of the same page in another language. Unknown addresses lead to its Home page. */
export function addressIn(current: Route, lang: Lang): string {
  const { page } = current;
  return page.kind === 'app' ? appPath(lang, page.appId) : homePath(lang);
}
