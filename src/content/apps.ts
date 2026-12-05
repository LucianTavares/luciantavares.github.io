/** Language independent app data. The slug of each app equals its identifier. */
export const appIds = ['com-deus', 'movimentos-de-amor', 'glicemia-facil'] as const;

export type AppId = (typeof appIds)[number];
