// @vitest-environment node
// Static audit of the style sources. Layout, loaded fonts and the effect of "reduce motion" are
// only proven in a real browser.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  literalColorsInCss,
  literalColorsInScript,
  literalScalesInCss,
  parseCss,
  unguardedMotion,
} from './test-css';

const TOKENS = 'src/styles/tokens.css';

const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .map((path) => join('src', path).replaceAll('\\', '/'))
  .sort();
const read = (path: string) => readFileSync(path, 'utf8');
const stylesheets = sources.filter((path) => path.endsWith('.css'));
const componentStyles = stylesheets.filter((path) => path !== TOKENS);
const scripts = sources.filter(
  (path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$|\/test-css\.ts$|^src\/test\//.test(path),
);

const base = parseCss(read('src/styles/base.css'));

describe('tokens as the only source', () => {
  it('audits the existing sources', () => {
    expect(componentStyles).toContain('src/styles/base.css');
    expect(scripts).toContain('src/App.tsx');
  });

  it.each(componentStyles)('%s has no literal colour, type, spacing, radius or motion', (path) => {
    expect(literalColorsInCss(read(path))).toEqual([]);
    expect(literalScalesInCss(read(path))).toEqual([]);
  });

  it.each(scripts)('%s has no literal colour', (path) => {
    expect(literalColorsInScript(read(path))).toEqual([]);
  });

  it('uses only declared tokens', () => {
    const css = stylesheets.map(read).join('\n');
    const declared = new Set(parseCss(css).map((item) => item.property));
    const used = [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1] ?? '');

    expect(used.filter((name) => !declared.has(name))).toEqual([]);
  });

  it.each([
    'color: #fff',
    'color: #D97745',
    'background: rgb(0 0 0 / 50%)',
    'border: 1px solid red',
    'box-shadow: 0 0 2px hsl(0 0% 0%)',
    'outline-color: var(--missing, white)',
    '--local: oklch(50% 0.1 20)',
  ])('detects the literal colour in "%s"', (declaration) => {
    expect(literalColorsInCss(`a { ${declaration}; }`)).toHaveLength(1);
  });

  it('accepts tokens and colour keywords that carry no colour of their own', () => {
    const css = `a { color: var(--color-on-primary); background: transparent;
      border-color: currentColor; white-space: nowrap; mask: url("#fff"); }`;

    expect(literalColorsInCss(css)).toEqual([]);
  });

  it('detects literal colours in components', () => {
    expect(literalColorsInScript("const style = { color: 'tomato' };")).toHaveLength(1);
    expect(literalColorsInScript('<path fill="#000" />')).toHaveLength(1);
    expect(literalColorsInScript('<a href="/#apps" fill="currentColor" />')).toEqual([]);
  });

  it.each([
    'font-family: Arial',
    'font-size: 18px',
    'margin: 0 0 1rem',
    'border-radius: 6px',
    'transition: color 200ms ease',
  ])('detects the literal scale in "%s"', (declaration) => {
    expect(literalScalesInCss(`a { ${declaration}; }`)).toHaveLength(1);
  });
});

describe('layout', () => {
  it('has a single breakpoint, at 760px', () => {
    const queries = stylesheets
      .flatMap((path) => [...read(path).matchAll(/@media([^{]+)\{/g)])
      .map((match) => (match[1] ?? '').trim())
      .filter((query) => /width/.test(query));

    expect(queries.length).toBeGreaterThan(0);
    expect(new Set(queries)).toEqual(new Set(['(width <= 760px)']));
  });

  it('centres a container of at most 1120px with side margins of 20 to 24px', () => {
    const container = Object.fromEntries(
      base.filter((item) => item.selector === 'main, .container').map((i) => [i.property, i.value]),
    );
    const tokens = parseCss(read(TOKENS));
    const values = (name: string) => tokens.filter((i) => i.property === name).map((i) => i.value);

    expect(container).toMatchObject({
      'max-width': 'var(--size-container-max)',
      'margin-inline': 'auto',
      'padding-inline': 'var(--space-page-margin)',
    });
    expect(values('--size-container-max')).toEqual(['1120px']);
    expect(values('--space-page-margin')).toEqual(['24px', '20px']);
  });
});

describe('reduced motion', () => {
  it.each(stylesheets)('%s moves only when the visitor did not ask to reduce motion', (path) => {
    expect(unguardedMotion(read(path))).toEqual([]);
  });

  it('keeps smooth scrolling for the other visitors', () => {
    expect(base).toContainEqual({
      atRules: ['@media (prefers-reduced-motion: no-preference)'],
      selector: 'html',
      property: 'scroll-behavior',
      value: 'smooth',
    });
  });

  it.each([
    'html { scroll-behavior: smooth; }',
    'a { transition: color var(--duration-state-change); }',
    '@media (width <= 760px) { a { animation-name: enter; } }',
    '@media (prefers-reduced-motion: reduce) { a { animation: enter; } }',
  ])('detects unguarded motion in "%s"', (css) => {
    expect(unguardedMotion(css)).toHaveLength(1);
  });
});

describe('fonts', () => {
  const entry = read('src/styles/index.ts');
  const imports = [...entry.matchAll(/^import '([^']+)';/gm)].map((match) => match[1] ?? '');
  const fontImports = imports.filter((path) => path.startsWith('@fontsource'));
  const faces = fontImports.flatMap((specifier) => {
    const file = join('node_modules', specifier);
    return [...read(file).matchAll(/@font-face\s*\{([^}]*)\}/g)].map((match) => ({
      file,
      body: match[1] ?? '',
    }));
  });

  it('are loaded by the client entry, with the tokens before the base styles', () => {
    expect(read('src/entry-client.tsx')).toContain("import './styles/index.ts';");
    expect(imports.indexOf('./tokens.css')).toBeGreaterThanOrEqual(0);
    expect(imports.indexOf('./base.css')).toBeGreaterThan(imports.indexOf('./tokens.css'));
  });

  it('are the families, styles and weights of ADR 004', () => {
    expect(fontImports).toEqual([
      '@fontsource-variable/playfair/opsz.css',
      '@fontsource-variable/playfair/opsz-italic.css',
      '@fontsource/poppins/latin-400.css',
      '@fontsource/poppins/latin-500.css',
      '@fontsource/poppins/latin-600.css',
      '@fontsource-variable/red-hat-mono/wght.css',
    ]);
  });

  it('swap in over a readable fallback and are files of the site itself', () => {
    expect(faces.length).toBeGreaterThan(0);
    for (const { file, body } of faces) {
      expect(body).toContain('font-display: swap');
      const urls = [...body.matchAll(/url\(([^)]+)\)/g)].map((match) => match[1] ?? '');
      expect(urls.length).toBeGreaterThan(0);
      for (const url of urls) {
        expect(url.startsWith('./files/')).toBe(true);
        expect(existsSync(join(dirname(file), url))).toBe(true);
      }
    }
  });

  it.each([
    ['--font-display', '"Playfair Variable", Georgia, serif'],
    ['--font-body', '"Poppins", system-ui, sans-serif'],
    ['--font-mono', '"Red Hat Mono Variable", ui-monospace, monospace'],
  ])('stacks %s with its fallbacks, naming a loaded family', (token, stack) => {
    expect(parseCss(read(TOKENS)).find((item) => item.property === token)?.value).toBe(stack);
    const family = stack.split(',')[0]?.replaceAll('"', '') ?? '';
    expect(faces.some(({ body }) => body.includes(`font-family: '${family}'`))).toBe(true);
  });

  it('covers the italic of the titles', () => {
    expect(
      faces.some(({ body }) => body.includes('Playfair') && body.includes('font-style: italic')),
    ).toBe(true);
  });
});

describe('no external resource', () => {
  it.each(stylesheets)('%s loads nothing from another origin', (path) => {
    expect(read(path)).not.toMatch(/https?:\/\/|url\(\s*["']?\/\/|data:/i);
  });
});
