import type { SiteContent } from './content/types.ts';
import { pageContent } from './head.ts';
import type { Route } from './routes.ts';

type AppProps = {
  route: Route;
  /** Visible text always comes from the content of the language, never from the component. */
  content: SiteContent;
};

export function App({ route, content }: AppProps) {
  return (
    <main>
      <h1>{pageContent(route, content).heading}</h1>
      {route.page.kind === 'not-found' && <a href="/">{content.notFound.homeLink}</a>}
    </main>
  );
}
