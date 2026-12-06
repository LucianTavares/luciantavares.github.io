/** Language independent app data. The slug of each app equals its identifier. */
export const appIds = ['com-deus', 'movimentos-de-amor', 'glicemia-facil'] as const;

export type AppId = (typeof appIds)[number];

export type AppData = {
  /** Name of the colour token of the app (ADR 004). */
  accentToken: `--color-app-${AppId}`;
  /** Health apps carry a notice that they do not replace medical guidance. */
  healthRelated: boolean;
  playStoreUrl: string;
};

const playStore = (packageName: string) =>
  `https://play.google.com/store/apps/details?id=${packageName}`;

export const appData: Record<AppId, AppData> = {
  'com-deus': {
    accentToken: '--color-app-com-deus',
    healthRelated: false,
    playStoreUrl: playStore('com.comdeus.app'),
  },
  'movimentos-de-amor': {
    accentToken: '--color-app-movimentos-de-amor',
    healthRelated: true,
    playStoreUrl: playStore('com.movimentosdeamor.app'),
  },
  'glicemia-facil': {
    accentToken: '--color-app-glicemia-facil',
    healthRelated: true,
    playStoreUrl: playStore('com.glicemiafacil.app'),
  },
};
