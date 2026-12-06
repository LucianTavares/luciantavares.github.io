import { classes } from '../components/classes.ts';
import { useContent } from '../content/context.ts';
import styles from './Header.module.css';
import { Navigation } from './Navigation.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export function Header() {
  const { brand } = useContent();
  return (
    <header className={styles.header}>
      <div className={classes('container', styles.bar)}>
        <a className={styles.brand} href="/">
          {brand}
        </a>
        <Navigation />
        {/* Place of the header controls, including the future language selector. */}
        <div className={styles.actions}>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
