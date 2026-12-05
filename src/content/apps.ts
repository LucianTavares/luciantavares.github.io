/** Language independent app data. The slug of each app equals its identifier. */
export const appIds = ['com-deus', 'movimentos-de-amor', 'glicemia-facil'] as const;

export type AppId = (typeof appIds)[number];

export type AppData = {
  /** Name of the colour token of the app (ADR 004). */
  accentToken: `--color-app-${AppId}`;
  /** Optional fields stay absent until confirmed by the owner of the site (ADR 003). */
  healthRelated?: boolean;
  playStoreUrl?: string;
};

export const appData: Record<AppId, AppData> = {
  'com-deus': { accentToken: '--color-app-com-deus' },
  'movimentos-de-amor': { accentToken: '--color-app-movimentos-de-amor' },
  'glicemia-facil': { accentToken: '--color-app-glicemia-facil' },
};
