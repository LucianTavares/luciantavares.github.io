import { classes } from './classes.ts';
import styles from './Icon.module.css';
import { type IconName, iconPaths } from './icon-paths.ts';

type IconProps = {
  name: IconName;
  className?: string;
};

/**
 * Always decorative: the meaning comes from the text, or the accessible name, of what holds it.
 * It takes the size and the colour of the surrounding text.
 */
export function Icon({ name, className }: IconProps) {
  return (
    <svg
      className={classes(styles.icon, className)}
      viewBox="0 -960 960 960"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
