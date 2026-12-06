import { useSyncExternalStore } from 'react';
import { classes } from '../components/classes.ts';
import { useContent } from '../content/context.ts';
import styles from './Footer.module.css';

// The year does not change often enough to be watched.
const noSubscription = () => () => {};
const currentYear = () => new Date().getFullYear();

export function Footer({ buildYear }: { buildYear: number }) {
  const { footer } = useContent();
  // Hydration repeats the year of the delivered HTML and only then takes the one of the visitor.
  const year = useSyncExternalStore(noSubscription, currentYear, () => buildYear);
  return (
    <footer className={styles.footer}>
      <div className={classes('container', styles.row)}>
        <span>{footer.signature}</span>
        <span>{footer.copyright(year)}</span>
      </div>
    </footer>
  );
}
