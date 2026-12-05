import { text } from 'node:stream/consumers';
import { prerenderToNodeStream } from 'react-dom/static';
import { getContent } from './content/index.ts';
import { renderHead } from './head.ts';
import { createPage } from './page.tsx';
import type { Route } from './routes.ts';

export type RenderedPage = {
  lang: string;
  routeId: string;
  head: string;
  html: string;
};

export async function render(route: Route): Promise<RenderedPage> {
  const errors: unknown[] = [];
  const { prelude } = await prerenderToNodeStream(createPage(route), {
    onError: (error) => {
      errors.push(error);
    },
  });
  const html = await text(prelude);
  // Errors recovered by React would otherwise produce a page that looks built.
  if (errors.length > 0) {
    throw new AggregateError(errors, `Failed to render route "${route.id}"`);
  }
  return {
    lang: route.lang,
    routeId: route.id,
    head: renderHead(route, getContent(route.lang)),
    html,
  };
}
