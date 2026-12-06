import { useSyncExternalStore } from 'react';
import { IconButton } from '../components/Button.tsx';
import { Icon } from '../components/Icon.tsx';
import { useContent } from '../content/context.ts';
import { chooseTheme, currentTheme, subscribeToTheme } from '../theme/theme.ts';
import styles from './ThemeToggle.module.css';

/** The server knows no theme: the delivered HTML has no button that could not work. */
const noTheme = () => null;

/** Switches between the dark and the light theme. Its name and icon tell what it will do. */
export function ThemeToggle() {
  const { themeLabels } = useContent();
  const theme = useSyncExternalStore(subscribeToTheme, currentTheme, noTheme);
  if (!theme) return null;
  const other = theme === 'dark' ? 'light' : 'dark';
  return (
    <IconButton label={themeLabels[other]} onClick={() => chooseTheme(other)}>
      {/* The stylesheet picks the icon from the theme attribute, the same that picks the colours. */}
      <Icon name="light_mode" className={styles.toLight} />
      <Icon name="dark_mode" className={styles.toDark} />
    </IconButton>
  );
}
