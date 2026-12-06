import type { ReactNode } from 'react';
import type { AppId } from '../content/apps.ts';
import styles from './Card.module.css';
import { classes } from './classes.ts';

type Base = { children: ReactNode };

type StaticCard = Base & {
  href?: undefined;
  /** Actions of the card. With them the card is a featured one. */
  footer?: ReactNode;
  /** App whose colour outlines the card under the pointer. */
  app?: AppId;
};

/** The whole card is the link, so it cannot hold other links or buttons. */
type LinkCard = Base & { href: string; footer?: undefined; app?: undefined };

export function Card({ href, footer, app, children }: StaticCard | LinkCard) {
  if (href !== undefined) {
    return (
      <a href={href} className={classes(styles.card, styles.interactive)}>
        {children}
      </a>
    );
  }
  if (!footer) {
    return <article className={classes(styles.card, app && styles[app])}>{children}</article>;
  }
  return (
    <article className={classes(styles.card, styles.featured, app && styles[app])}>
      <div className={styles.body}>{children}</div>
      <footer className={styles.footer}>{footer}</footer>
    </article>
  );
}
