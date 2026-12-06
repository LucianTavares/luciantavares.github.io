import { classes } from '../components/classes.ts';
import { useContent } from '../content/context.ts';
import { homePath, type Route } from '../routes.ts';
import styles from './Header.module.css';
import { LanguageLink } from './LanguageLink.tsx';
import { Navigation } from './Navigation.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export function Header({ route }: { route: Route }) {
  const { brand, lang } = useContent();
  return (
    <header className={styles.header}>
      <div className={classes('container', styles.bar)}>
        <a className={styles.brand} href={homePath(lang)}>
          {brand}
        </a>
        <Navigation />
        <div className={styles.actions}>
          <LanguageLink route={route} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
