import { readFileSync } from 'node:fs';
import styles from '../layout/Header.module.css';
import { MOBILE_QUERY } from '../layout/Navigation.tsx';
import { parseCss } from '../styles/test-css.ts';

/**
 * jsdom evaluates no media query, so this applies the `display` rules the header stylesheet has for
 * one kind of screen. What is hidden by them leaves the keyboard order of the tests.
 */
export function applyHeaderStyles(screen: 'mobile' | 'desktop') {
  const rules = parseCss(readFileSync('src/layout/Header.module.css', 'utf8'))
    .filter(({ property }) => property === 'display')
    .filter(
      ({ atRules }) =>
        atRules.length === 0 || (screen === 'mobile' && atRules[0] === `@media ${MOBILE_QUERY}`),
    )
    .map(({ selector, value }) => {
      const scoped = selector.replace(/\.([a-z]\w*)/gi, (_, name: string) => `.${styles[name]}`);
      return `${scoped} { display: ${value}; }`;
    });
  const sheet = document.createElement('style');
  sheet.textContent = rules.join('\n');
  document.head.append(sheet);
}
