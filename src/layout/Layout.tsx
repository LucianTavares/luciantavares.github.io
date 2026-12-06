import type { ReactNode } from 'react';
import { useContent } from '../content/context.ts';
import type { Route } from '../routes.ts';
import { Footer } from './Footer.tsx';
import { Header } from './Header.tsx';
import styles from './Layout.module.css';

const MAIN_ID = 'conteudo';

type LayoutProps = {
  route: Route;
  buildYear: number;
  children: ReactNode;
};

/** Frame shared by every page, including the not found one. */
export function Layout({ route, buildYear, children }: LayoutProps) {
  const { skipLink } = useContent();
  return (
    <>
      <a className={styles.skip} href={`#${MAIN_ID}`}>
        {skipLink}
      </a>
      <Header route={route} />
      {/* Focusable by script only, so that the skip link moves the focus in every browser. */}
      <main id={MAIN_ID} tabIndex={-1}>
        {children}
      </main>
      <Footer buildYear={buildYear} />
    </>
  );
}
