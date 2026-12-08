import type { Lang } from '../routes.ts';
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

export type TextLink = {
  label: string;
  href: string;
  /** Language of the destination, when it differs from the one of the page. */
  hrefLang?: Lang;
};

export type LegalLink = TextLink & {
  kind: 'privacy' | 'data-deletion' | 'account-deletion';
};

export type TitledText = { title: string; text: string };

/** `heading` is the name of the app. */
export type AppContent = PageContent & {
  category: string;
  summary: string;
  features: readonly TitledText[];
  /** Medical notices of the health apps. */
  warnings?: readonly string[];
  /** Attribution required by third party material shown in the page. */
  credits?: { text: string; links: readonly TextLink[] };
  icon: ImageContent;
  screenshots: readonly ImageContent[];
  /** Remark about the screenshots, shown under them. */
  screenshotNote?: string;
  legalLinks: readonly LegalLink[];
};

/** Index and title shown at the start of a section. */
export type SectionHeading = { index: string; title: string };

export type CareerRole = {
  period: string;
  company: string;
  role: string;
  description: string;
};

export type HomeContent = PageContent & {
  eyebrow: string;
  /** Part of the heading shown as emphasis. It must be contained in the heading. */
  highlight: string;
  intro: string;
  appsCta: string;
  contactCta: string;
  metricsLabel: string;
  metrics: readonly { value: string; text: string }[];
  about: SectionHeading & { paragraphs: readonly string[] };
  apps: SectionHeading & {
    detailsLabel: string;
    detailsName: (app: string) => string;
    storeLabel: string;
    storeName: (app: string) => string;
  };
  openSource: SectionHeading & {
    badges: readonly string[];
    paragraphs: readonly string[];
    flowLabel: string;
    flow: readonly string[];
    flowNote: string;
    cta: string;
    presentationCta: string;
    downloadCta: string;
    deck: {
      title: string;
      note: string;
      previous: string;
      next: string;
      position: (current: number, total: number) => string;
      /** One description for each slide, in order. */
      slides: readonly string[];
    };
  };
  process: SectionHeading & { steps: readonly TitledText[] };
  career: SectionHeading & { intro: string; roles: readonly CareerRole[] };
  stack: SectionHeading & { intro: string; listLabel: string; items: readonly string[] };
  contact: SectionHeading & {
    text: string;
    emailLabel: string;
    linkedinLabel: string;
    githubLabel: string;
  };
};

/** Texts shared by the detail pages of the apps. */
export type AppPageContent = {
  back: string;
  storeButton: string;
  gallery: SectionHeading;
  features: SectionHeading;
  noticeTitle: string;
  legalTitle: string;
  creditsTitle: string;
};

/** Every visible and accessibility text of the site, for one language. */
export type SiteContent = {
  lang: Lang;
  brand: string;
  /** Link that jumps over the header to the main content. */
  skipLink: string;
  /** Accessible name of the main navigation. */
  navigationLabel: string;
  /** Accessible name of the button that opens and closes the navigation on small screens. */
  menuLabel: string;
  /** Accessible name of the theme button, by the theme it switches to. */
  themeLabels: Record<Theme, string>;
  /** Link to the same page in the other language, written in that language. */
  languageSwitch: { lang: Lang; label: string; name: string };
  /** Name of each section in the navigation. */
  sections: Record<SectionId, string>;
  footer: {
    signature: string;
    copyright: (year: number) => string;
  };
  home: HomeContent;
  appPage: AppPageContent;
  notFound: PageContent & {
    homeLink: string;
    /** The single page for unknown addresses also speaks the other language (ADR 003). */
    otherLanguage?: { lang: Lang; text: string; homeLink: string };
  };
  apps: Record<AppId, AppContent>;
};
