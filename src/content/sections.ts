import { homePath, type Lang } from '../routes.ts';

/** Sections of the navigation, in the order of the Home page. The identifiers are the anchors and are the same in every language. */
export const sectionIds = ['sobre', 'apps', 'opensource', 'trajetoria', 'contato'] as const;

export type SectionId = (typeof sectionIds)[number];

/** Address of a section that works from any page. */
export const sectionHref = (lang: Lang, id: SectionId) => `${homePath(lang)}#${id}`;
