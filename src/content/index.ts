import type { Lang } from '../routes.ts';
import { site as ptBR } from './pt-BR/site.ts';
import type { SiteContent } from './types.ts';

const contentByLang: Record<Lang, SiteContent> = { 'pt-BR': ptBR };

export function getContent(lang: Lang): SiteContent {
  return contentByLang[lang];
}
