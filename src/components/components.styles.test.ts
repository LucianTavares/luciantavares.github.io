// @vitest-environment node
// Static audit of the component styles. Literal values are audited in src/styles/styles.test.ts.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { appIds } from '../content/apps';
import { type Declaration, parseCss } from '../styles/test-css';
import { type IconName, iconPaths } from './icon-paths';

const read = (name: string) => readFileSync(`src/components/${name}`, 'utf8');
const css = (component: string) => parseCss(read(`${component}.module.css`));

const selectors = (declarations: Declaration[]) =>
  declarations.flatMap((item) => item.selector.split(',').map((part) => part.trim()));

describe('component styles', () => {
  // A variant without its class would silently look like nothing.
  it.each([
    ['Icon', ['icon']],
    ['Badge', ['badge', 'neutral', 'accent', 'dot']],
    ['Button', ['button', 'icon', 'primary', 'secondary', 'iconButton']],
    ['Card', ['card', 'featured', 'body', 'footer', 'interactive', ...appIds]],
    [
      'Typography',
      [
        ...['heading', 'display', 'headline-lg', 'headline-md', 'title-lg', 'title-md'],
        ...['text', 'body-lg', 'body-md', 'default', 'label', 'muted', 'primary', 'accent'],
        ...appIds,
      ],
    ],
  ])('%s declares every class it can apply', (component, names) => {
    const declared = selectors(css(component)).join(' ');

    for (const name of names) expect(declared).toMatch(new RegExp(`\\.${name}(?![\\w-])`));
  });

  // The global "a:hover" colour outranks a single class: without repeating the colour, the label
  // of a primary link would take the colour of its own background.
  it.each([
    ['Button', '.primary'],
    ['Button', '.secondary'],
    ['Card', '.interactive'],
  ])('%s %s keeps its text colour under the pointer and shows another cue', (component, name) => {
    const declarations = css(component);
    const colorOf = (selector: string) =>
      declarations.find(
        (item) => item.property === 'color' && item.selector.split(', ').includes(selector),
      )?.value;
    const hover = declarations.filter(
      (item) => item.atRules.length === 0 && item.selector.split(', ').includes(`${name}:hover`),
    );
    const base = name === '.interactive' ? '.card' : name;

    expect(colorOf(base)).toBeDefined();
    expect(colorOf(`${name}:hover`)).toBe(colorOf(base));
    // The cue holds with reduced motion and does not depend on the text colour.
    expect(hover.map((item) => item.property)).toEqual(
      expect.arrayContaining([expect.stringMatching(/^(text-decoration|border-color)$/)]),
    );
  });
});

describe('component sources', () => {
  const sources = readdirSync('src/components').filter((name) => !/\.test\.tsx?$/.test(name));

  it('has the audited files', () => {
    expect(sources).toContain('icon-paths.ts');
  });

  it.each(sources)('%s uses no icon font, base64 or file of design/', (name) => {
    expect(read(name)).not.toMatch(/material-symbols-|base64|data:|design\//i);
  });

  // Git blob identifiers of the original files at the recorded commit: an edited or mistyped
  // drawing or licence can no longer be presented as the official one.
  const gitBlob = (content: Buffer) =>
    createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex');

  it('publishes with the site the full licence of the source repository', () => {
    const published = 'public/licenses/apache-2.0.txt';
    const address = '/licenses/apache-2.0.txt';

    expect(gitBlob(readFileSync(published))).toBe('7a4a3ea2424c09fbe48d455aed1eaa94d9124835');
    expect(readFileSync('THIRD-PARTY-NOTICES.md', 'utf8')).toContain(`](${published})`);
    expect(read('icon-paths.ts')).toContain(address);
  });

  it.each(
    Object.entries({
      arrow_back: 'cba0c8b2a8d7393e472c4940bf66c6338d0aa1a8',
      arrow_outward: 'c3055d799d343e67da4bc1cd4aa469ac1975216f',
      close: '5a60c58e77bd20036a345d0befd31fc5741317e4',
      dark_mode: '43a797e8e355cd790f645de6bd2afaf3092163bf',
      favorite: 'b79e3c10ccf8c78ed6c45333f7c48aa38a6350e1',
      info: '05606f4e59e3deaee59302d77c3ed09138194224',
      light_mode: '8e4e9d0d9f4d2209f524183f7bf89dd0e3a911d3',
      menu: '2f427e91c893dcc8acd9c9c83197238dbfee6e58',
      menu_book: 'b3be43d4ac2dfa8a02f4250fba3abab147b89ab9',
      monitoring: 'cf94f4936092cc626a0e1943717e46389e318792',
      picture_as_pdf: '5217155548f4466c98e9d21c0e96c2fbde36edad',
      shop: '204952f5eedb2d45443c537b76e2bc735ed4a23c',
    } satisfies Record<IconName, string>) as [IconName, string][],
  )('draws %s exactly as the official file', (name, blob) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="${iconPaths[name]}"/></svg>`;

    expect(gitBlob(Buffer.from(svg))).toBe(blob);
  });

  it('records the origin and the licence of the icons', () => {
    const commit = /[0-9a-f]{40}/.exec(read('icon-paths.ts'))?.[0];
    const notice = readFileSync('THIRD-PARTY-NOTICES.md', 'utf8');

    expect(read('icon-paths.ts')).toContain('@license Apache-2.0');
    expect(commit).toBeDefined();
    expect(notice).toContain(commit);
    expect(notice).toContain('Apache License, Version 2.0');
  });
});
