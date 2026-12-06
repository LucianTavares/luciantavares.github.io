import { createContext, useContext } from 'react';
import type { SiteContent } from './types.ts';

/** Content of the language of the current route (ADR 003). */
export const ContentContext = createContext<SiteContent | null>(null);

export function useContent(): SiteContent {
  const content = useContext(ContentContext);
  if (!content) throw new Error('Missing ContentContext');
  return content;
}
