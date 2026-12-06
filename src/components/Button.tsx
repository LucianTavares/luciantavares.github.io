import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react';
import styles from './Button.module.css';
import { classes } from './classes.ts';
import { Icon } from './Icon.tsx';
import type { IconName } from './icon-paths.ts';

type Appearance = {
  variant?: 'primary' | 'secondary';
  /** Decorative icon before the label. */
  icon?: IconName;
  children: ReactNode;
};

type LinkProps = Appearance &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'> & { href: string };

type ActionProps = Appearance &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { href?: undefined };

/** With an address it is a link, which goes somewhere; without one it is a button, which acts. */
export function Button(props: LinkProps | ActionProps) {
  const { variant = 'primary', icon, children, className, ...element } = props;
  const names = classes(styles.button, styles[variant], className);
  const content = (
    <>
      {icon && <Icon name={icon} className={styles.icon} />}
      {children}
    </>
  );

  if (element.href !== undefined) {
    return (
      <a {...element} className={names}>
        {content}
      </a>
    );
  }
  const { href: _, type = 'button', ...button } = element;
  return (
    <button {...button} type={type} className={names}>
      {content}
    </button>
  );
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'children'> & {
  /** Accessible name, from the content of the language: the icon alone says nothing. */
  label: string;
  children: ReactNode;
};

/** Square button whose only visible content is an icon. */
export function IconButton({
  label,
  className,
  type = 'button',
  children,
  ...button
}: IconButtonProps) {
  return (
    <button
      {...button}
      type={type}
      className={classes(styles.iconButton, className)}
      aria-label={label}
    >
      {children}
    </button>
  );
}
