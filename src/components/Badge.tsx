import type { ReactNode } from 'react';
import styles from './Badge.module.css';
import { classes } from './classes.ts';

type BadgeProps = {
  variant?: 'neutral' | 'accent';
  children: ReactNode;
};

/** Short static label, such as a number, a licence or a version. */
export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return <span className={classes(styles.badge, styles[variant])}>{children}</span>;
}

/** Purely decorative mark that goes beside a text. */
export function BadgeDot() {
  return <span className={styles.dot} aria-hidden="true" />;
}
