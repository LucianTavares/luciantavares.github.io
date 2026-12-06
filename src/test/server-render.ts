import { vi } from 'vitest';
import type { Route } from '../routes.ts';

/**
 * Renders a route as the build does, for tests that also render in the DOM. The server renderer
 * gets its own copy of the site modules: in real use it never shares the language context with the
 * browser renderer, and React reports an error when both use the same one.
 */
export async function renderOnServer(route: Route) {
  vi.resetModules();
  const server = await import('../entry-server.tsx');
  return server.render(route);
}
