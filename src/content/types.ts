import type { AppId } from './apps.ts';

/** Title and description of a page, used both in the document head and on screen. */
export type PageContent = {
  title: string;
  description: string;
  heading: string;
};

export type AppContent = PageContent;

/** Every visible and accessibility text of the site, for one language. */
export type SiteContent = {
  home: PageContent;
  notFound: PageContent & { homeLink: string };
  apps: Record<AppId, AppContent>;
};
