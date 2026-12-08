/** The only source of the e-mail and profile addresses (AC16). */
export const links = {
  email: 'mailto:lucian.sistemas.sc@gmail.com',
  linkedin: 'https://linkedin.com/in/lucian-silva',
  github: 'https://github.com/LucianTavares',
  beltcrew: 'https://github.com/LucianTavares/beltcrew',
} as const;

/** BeltCrew slides, served from "public/". Only available in Portuguese. */
export const beltcrewPresentation = '/beltcrew/beltcrew-visao-de-produto.pdf';

/** Each address as it is written on screen: without scheme. */
export const linkText = (href: string) => href.replace(/^(mailto:|https:\/\/)/, '');

/** Credit required by the licence of the Bible text shown in the screenshots of Com Deus. */
export const bibleLinks = {
  licence: 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br',
  licenceEn: 'https://creativecommons.org/licenses/by-sa/4.0/',
  source: 'https://open.bible',
} as const;
