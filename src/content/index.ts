import type { Lang } from '../routes.ts';
import { site as en } from './en/site.ts';
import { site as ptBR } from './pt-BR/site.ts';
import type { SiteContent } from './types.ts';

// Both dictionaries are small and ship together: loading one on demand would add a request before
// hydration.
const contentByLang: Record<Lang, SiteContent> = { 'pt-BR': ptBR, en };

export function getContent(lang: Lang): SiteContent {
  return contentByLang[lang];
}
