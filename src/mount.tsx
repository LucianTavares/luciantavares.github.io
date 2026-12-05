import { createRoot, hydrateRoot, type Root, type RootOptions } from 'react-dom/client';
import { getContent } from './content/index.ts';
import { pageContent } from './head.ts';
import { createPage } from './page.tsx';
import { findRouteById, findRouteByPath } from './routes.ts';

/**
 * Pre-rendered HTML names its route in `data-route`, so the 404 page hydrates on any address.
 * In development the attribute is empty and the route comes from the address.
 */
export function mount(container: HTMLElement, pathname: string, options?: RootOptions): Root {
  const routeId = container.dataset.route;
  if (routeId) {
    const route = findRouteById(routeId);
    // Leaving the delivered HTML untouched is better than replacing it with another page.
    if (!route) throw new Error(`Unknown route "${routeId}"`);
    return hydrateRoot(container, createPage(route), options);
  }

  const route = findRouteByPath(pathname);
  document.documentElement.lang = route.lang;
  document.title = pageContent(route, getContent(route.lang)).title;
  const root = createRoot(container, options);
  root.render(createPage(route));
  return root;
}
