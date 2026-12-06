// @vitest-environment node
// The site ships the fonts, so it publishes their licence, with the copyright notice of each one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const fonts = [
  ['@fontsource-variable/playfair', 'ofl-1.1-playfair.txt', 'The Playfair Project Authors'],
  ['@fontsource/poppins', 'ofl-1.1-poppins.txt', 'The Poppins Project Authors'],
  ['@fontsource-variable/red-hat-mono', 'ofl-1.1-red-hat-mono.txt', 'The Red Hat Project Authors'],
] as const;

const notices = readFileSync('THIRD-PARTY-NOTICES.md', 'utf8');

describe('font licences', () => {
  it('cover every font package of the site', () => {
    const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as {
      dependencies: Record<string, string>;
    };

    expect(Object.keys(dependencies).filter((name) => name.startsWith('@fontsource'))).toEqual(
      fonts.map(([name]) => name).sort((a, b) => a.localeCompare(b)),
    );
  });

  it.each(fonts)('publishes the licence of %s exactly as installed', (name, file, holder) => {
    const published = readFileSync(`public/licenses/${file}`);

    expect(published.equals(readFileSync(`node_modules/${name}/LICENSE`))).toBe(true);
    expect(published.toString()).toContain(holder);
    expect(published.toString()).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(notices).toContain(`](public/licenses/${file})`);
    expect(notices).toContain(`/licenses/${file}`);
  });
});
