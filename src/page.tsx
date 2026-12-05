import { StrictMode } from 'react';
import { App } from './App.tsx';
import { getContent } from './content/index.ts';
import type { Route } from './routes.ts';

/** The tree of a route. Server and client must render exactly this to hydrate cleanly. */
export function createPage(route: Route, buildYear: number) {
  return (
    <StrictMode>
      <App route={route} content={getContent(route.lang)} buildYear={buildYear} />
    </StrictMode>
  );
}
