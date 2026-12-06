// Real icons and screenshots of the apps, converted to WebP (ADR 004). The screenshots carry
// Portuguese text: another language gets its own folder when it has its own captures.
import comDeusIcon from '../assets/apps/com-deus/icon.webp';
import comDeus1 from '../assets/apps/com-deus/pt-BR/screen-1.webp';
import comDeus2 from '../assets/apps/com-deus/pt-BR/screen-2.webp';
import comDeus3 from '../assets/apps/com-deus/pt-BR/screen-3.webp';
import comDeus4 from '../assets/apps/com-deus/pt-BR/screen-4.webp';
import glicemiaIcon from '../assets/apps/glicemia-facil/icon.webp';
import glicemia1 from '../assets/apps/glicemia-facil/pt-BR/screen-1.webp';
import glicemia2 from '../assets/apps/glicemia-facil/pt-BR/screen-2.webp';
import glicemia3 from '../assets/apps/glicemia-facil/pt-BR/screen-3.webp';
import glicemia4 from '../assets/apps/glicemia-facil/pt-BR/screen-4.webp';
import movimentosIcon from '../assets/apps/movimentos-de-amor/icon.webp';
import movimentos1 from '../assets/apps/movimentos-de-amor/pt-BR/screen-1.webp';
import movimentos2 from '../assets/apps/movimentos-de-amor/pt-BR/screen-2.webp';
import movimentos3 from '../assets/apps/movimentos-de-amor/pt-BR/screen-3.webp';
import movimentos4 from '../assets/apps/movimentos-de-amor/pt-BR/screen-4.webp';
import type { AppId } from './apps.ts';
import type { ImageContent } from './types.ts';

export const icons: Record<AppId, string> = {
  'com-deus': comDeusIcon,
  'movimentos-de-amor': movimentosIcon,
  'glicemia-facil': glicemiaIcon,
};

type Source = Omit<ImageContent, 'alt'>;

const tall = (src: string): Source => ({ src, width: 480, height: 1067 });
const storeArt = (src: string): Source => ({ src, width: 480, height: 853 });

const sources = {
  'com-deus': [tall(comDeus1), tall(comDeus2), tall(comDeus3), tall(comDeus4)],
  'movimentos-de-amor': [
    storeArt(movimentos1),
    storeArt(movimentos2),
    storeArt(movimentos3),
    storeArt(movimentos4),
  ],
  'glicemia-facil': [tall(glicemia1), tall(glicemia2), tall(glicemia3), tall(glicemia4)],
} satisfies Record<AppId, Source[]>;

type Alts = readonly [string, string, string, string];

export const screenshots = (appId: AppId, alts: Alts): ImageContent[] =>
  sources[appId].map((source, index) => ({ ...source, alt: alts[index] as string }));

export const icon = (appId: AppId, alt: string): ImageContent => ({
  src: icons[appId],
  width: 192,
  height: 192,
  alt,
});
