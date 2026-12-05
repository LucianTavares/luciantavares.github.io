import type { AppId } from '../apps.ts';
import type { AppContent } from '../types.ts';

export const apps: Record<AppId, AppContent> = {
  'com-deus': {
    heading: 'Com Deus',
    title: 'Com Deus | Lucian Tavares',
    description: 'Página do app Com Deus no portfólio de Lucian Tavares.',
  },
  'movimentos-de-amor': {
    heading: 'Movimentos de Amor',
    title: 'Movimentos de Amor | Lucian Tavares',
    description: 'Página do app Movimentos de Amor no portfólio de Lucian Tavares.',
  },
  'glicemia-facil': {
    heading: 'Glicemia Fácil',
    title: 'Glicemia Fácil | Lucian Tavares',
    description: 'Página do app Glicemia Fácil no portfólio de Lucian Tavares.',
  },
};
