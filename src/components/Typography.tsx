import type { ReactNode } from 'react';
import type { AppId } from '../content/apps.ts';
import { classes } from './classes.ts';
import styles from './Typography.module.css';

type HeadingProps = {
  /** Place in the outline of the page. */
  level: 1 | 2 | 3;
  /** Visual size, independent of the level. */
  size: 'display' | 'headline-lg' | 'headline-md' | 'title-lg' | 'title-md';
  id?: string;
  /** An `em` inside it is the highlighted word of the title. */
  children: ReactNode;
};

export function Heading({ level, size, id, children }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={classes(styles.heading, styles[size])}>
      {children}
    </Tag>
  );
}

type TextProps = {
  size?: 'body-lg' | 'body-md';
  tone?: 'default' | 'muted';
  children: ReactNode;
};

export function Text({ size = 'body-md', tone = 'default', children }: TextProps) {
  return <p className={classes(styles.text, styles[size], styles[tone])}>{children}</p>;
}

type LabelProps = {
  tone?: 'muted' | 'primary' | 'accent' | AppId;
  children: ReactNode;
};

/** Small monospaced text, such as a section index or a category. */
export function Label({ tone = 'muted', children }: LabelProps) {
  return <span className={classes(styles.label, styles[tone])}>{children}</span>;
}
