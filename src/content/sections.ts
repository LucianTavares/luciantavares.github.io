/** Sections of the Home page, in order. The identifiers are the anchors and are the same in every language. */
export const sectionIds = ['sobre', 'apps', 'opensource', 'trajetoria', 'contato'] as const;

export type SectionId = (typeof sectionIds)[number];

/** Address of a section that works from any page. */
export const sectionHref = (id: SectionId) => `/#${id}`;
