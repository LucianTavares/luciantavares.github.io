import { ContentContext } from './content/context.ts';
import type { SiteContent } from './content/types.ts';
import { Layout } from './layout/Layout.tsx';
import { AppPage } from './pages/AppPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import type { Page, Route } from './routes.ts';

type AppProps = {
  route: Route;
  /** Visible text always comes from the content of the language, never from the component. */
  content: SiteContent;
  /** Year written in the delivered HTML. */
  buildYear: number;
};

function CurrentPage({ page }: { page: Page }) {
  switch (page.kind) {
    case 'home':
      return <HomePage />;
    case 'app':
      return <AppPage appId={page.appId} />;
    case 'not-found':
      return <NotFoundPage />;
  }
}

export function App({ route, content, buildYear }: AppProps) {
  return (
    <ContentContext value={content}>
      <Layout route={route} buildYear={buildYear}>
        <CurrentPage page={route.page} />
      </Layout>
    </ContentContext>
  );
}
