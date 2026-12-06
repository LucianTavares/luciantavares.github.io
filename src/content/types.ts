import type { Theme } from '../theme/theme.ts';
import type { AppId } from './apps.ts';
import type { SectionId } from './sections.ts';

/** Title and description of a page, used both in the document head and on screen. */
export type PageContent = {
  title: string;
  description: string;
  heading: string;
};

export type ImageContent = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type LegalLink = {
  kind: 'privacy' | 'data-deletion' | 'account-deletion';
  label: string;
  href: string;
};

/**
 * `heading` is the name of the app. What is not confirmed stays absent, and the page draws nothing
 * for it (ADR 003): no placeholder text, no `#` address.
 */
export type AppContent = PageContent & {
  summary?: string;
  features?: readonly string[];
  warnings?: readonly string[];
  icon?: ImageContent;
  screenshots?: readonly ImageContent[];
  legalLinks?: readonly LegalLink[];
};

/** Every visible and accessibility text of the site, for one language. */
export type SiteContent = {
  brand: string;
  /** Link that jumps over the header to the main content. */
  skipLink: string;
  /** Accessible name of the main navigation. */
  navigationLabel: string;
  /** Accessible name of the button that opens and closes the navigation on small screens. */
  menuLabel: string;
  /** Accessible name of the theme button, by the theme it switches to. */
  themeLabels: Record<Theme, string>;
  /** Name of each section, in the navigation and as its title on the Home page. */
  sections: Record<SectionId, string>;
  footer: {
    signature: string;
    copyright: (year: number) => string;
  };
  home: PageContent;
  notFound: PageContent & { homeLink: string };
  apps: Record<AppId, AppContent>;
};
