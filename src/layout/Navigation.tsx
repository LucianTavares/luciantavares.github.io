import {
  type FocusEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { IconButton } from '../components/Button.tsx';
import { Icon } from '../components/Icon.tsx';
import { useContent } from '../content/context.ts';
import { type SectionId, sectionHref, sectionIds } from '../content/sections.ts';
import styles from './Header.module.css';

/** The same condition as the mobile rules of the stylesheets (ADR 004). */
export const MOBILE_QUERY = '(width <= 760px)';

const LIST_ID = 'menu-principal';

const noSubscription = () => () => {};

/**
 * Main navigation. On small screens the list goes behind a menu button, and only the stylesheet
 * hides it, so that wider screens never depend on the state of the menu.
 */
export function Navigation() {
  const { lang, menuLabel, navigationLabel, sections } = useContent();
  // The delivered HTML has no menu button: until the script runs, or if it never does, the list
  // stays in view and nothing is offered that cannot work.
  const scripted = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // The focused item is about to disappear: the focus goes back to what opened the menu.
      if (list.current?.contains(document.activeElement)) toggle.current?.focus();
      close();
    };
    // A page restored from the back and forward cache comes back as it was left.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) close();
    };
    const mobile = window.matchMedia?.(MOBILE_QUERY);
    const onWidthChange = (event: MediaQueryListEvent) => {
      if (!event.matches) close();
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', close);
    window.addEventListener('pageshow', onPageShow);
    mobile?.addEventListener('change', onWidthChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', close);
      window.removeEventListener('pageshow', onPageShow);
      mobile?.removeEventListener('change', onWidthChange);
    };
  }, [open]);

  function choose(event: MouseEvent, id: SectionId) {
    // With a modifier key the address opens elsewhere and this page stays as it is.
    if (!open || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The chosen item disappears with the menu: the focus follows it to its section, when the
    // section is on this page. The browser does the scrolling.
    (document.getElementById(id) ?? toggle.current)?.focus({ preventScroll: true });
    setOpen(false);
  }

  // The open menu covers the page: it must not stay over whatever receives the focus next.
  function closeWhenFocusLeaves(event: FocusEvent<HTMLElement>) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  const menuState = open ? 'open' : 'closed';
  return (
    <nav
      className={styles.nav}
      aria-label={navigationLabel}
      data-menu={scripted ? menuState : undefined}
      onBlur={closeWhenFocusLeaves}
    >
      {scripted && (
        <IconButton
          ref={toggle}
          className={styles.toggle}
          label={menuLabel}
          aria-expanded={open}
          aria-controls={LIST_ID}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </IconButton>
      )}
      <ul ref={list} id={LIST_ID} className={styles.list}>
        {sectionIds.map((id) => (
          <li key={id}>
            <a
              className={styles.link}
              href={sectionHref(lang, id)}
              onClick={(event) => choose(event, id)}
            >
              {sections[id]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
