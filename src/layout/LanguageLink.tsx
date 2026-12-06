import { useContent } from '../content/context.ts';
import { addressIn, type Route } from '../routes.ts';
import styles from './LanguageLink.module.css';

/** A plain link to the same page in the other language (ADR 003): it works without the script. */
export function LanguageLink({ route }: { route: Route }) {
  const { languageSwitch } = useContent();
  const { lang, label, name } = languageSwitch;
  return (
    <a
      className={styles.link}
      href={addressIn(route, lang)}
      hrefLang={lang}
      lang={lang}
      aria-label={name}
    >
      {label}
    </a>
  );
}
