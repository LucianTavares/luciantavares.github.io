import { Button } from '../components/Button.tsx';
import { Heading } from '../components/Typography.tsx';
import { useContent } from '../content/context.ts';

export function NotFoundPage() {
  const { notFound } = useContent();
  return (
    <>
      <Heading level={1} size="display">
        {notFound.heading}
      </Heading>
      <Button href="/" icon="arrow_back">
        {notFound.homeLink}
      </Button>
    </>
  );
}
