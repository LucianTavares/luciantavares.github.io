import { Heading } from '../components/Typography.tsx';
import type { AppId } from '../content/apps.ts';
import { useContent } from '../content/context.ts';

/** The single detail page of the apps (ADR 003). */
export function AppPage({ appId }: { appId: AppId }) {
  const { apps } = useContent();
  return (
    <Heading level={1} size="display">
      {apps[appId].heading}
    </Heading>
  );
}
