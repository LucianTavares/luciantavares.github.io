import { Button } from '../components/Button.tsx';
import { Heading, Text } from '../components/Typography.tsx';
import { useContent } from '../content/context.ts';
import { homePath } from '../routes.ts';
import styles from './Pages.module.css';

export function NotFoundPage() {
  const { lang, notFound } = useContent();
  const other = notFound.otherLanguage;
  return (
    <div className={styles.hero}>
      <Heading level={1} size="display">
        {notFound.heading}
      </Heading>
      <div className={styles.actions}>
        <Button href={homePath(lang)} icon="arrow_back">
          {notFound.homeLink}
        </Button>
      </div>
      {other && (
        <div lang={other.lang}>
          <Text tone="muted">{other.text}</Text>
          <a href={homePath(other.lang)} hrefLang={other.lang}>
            {other.homeLink}
          </a>
        </div>
      )}
    </div>
  );
}
