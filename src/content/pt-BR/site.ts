import type { SiteContent } from '../types.ts';
import { apps } from './apps.ts';

export const site: SiteContent = {
  home: {
    heading: 'Lucian Tavares',
    // Title and description are the ones of the currently published site.
    title: 'Lucian Tavares | Backend Engineer',
    description:
      'Lucian Tavares, Backend Engineer especializado em Node.js, TypeScript, sistemas distribuídos e AWS.',
  },
  notFound: {
    heading: 'Página não encontrada',
    title: 'Página não encontrada | Lucian Tavares',
    description: 'A página procurada não foi encontrada.',
    homeLink: 'Voltar para a página inicial',
  },
  apps,
};
