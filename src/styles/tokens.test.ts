// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast, parseCss } from './test-css';

const declarations = parseCss(readFileSync('src/styles/tokens.css', 'utf8'));

function block(selector: string): Map<string, string> {
  return new Map(
    declarations
      .filter((item) => item.selector === selector && item.atRules.length === 0)
      .map((item) => [item.property, item.value]),
  );
}

const dark = block(':root');
const lightOverrides = block(':root[data-theme="light"]');
const themes = { dark, light: new Map([...dark, ...lightOverrides]) };

const colorNames = (tokens: Map<string, string>) =>
  [...tokens.keys()].filter((name) => name.startsWith('--color-')).sort();

function color(tokens: Map<string, string>, name: string): string {
  const value = tokens.get(`--color-${name}`);
  if (!value) throw new Error(`Missing token --color-${name}`);
  return value;
}

type Pair = [foreground: string, background: string];

const on = (foregrounds: string[], backgrounds: string[]): Pair[] =>
  foregrounds.flatMap((foreground) =>
    backgrounds.map((background): Pair => [foreground, background]),
  );

/** Surfaces up to "high", then the ones that need the stronger accent text. */
const baseSurfaces = [
  'background',
  'surface',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
];
const cardSurfaces = [...baseSurfaces, 'surface-container-highest'];
const otherSurfaces = ['surface-dim', 'surface-bright', 'surface-variant'];
const allSurfaces = [...cardSurfaces, ...otherSurfaces];

/** Text pairs: 4.5:1. */
const textPairs: Pair[] = [
  ...on(['on-surface', 'on-surface-variant'], allSurfaces),
  ['on-background', 'background'],
  ...on(['accent-text'], baseSurfaces),
  ...on(
    ['accent-text-on-highest'],
    ['surface-container-highest', 'surface-bright', 'surface-variant'],
  ),
  ...on(
    ['app-com-deus-text', 'app-movimentos-de-amor-text', 'app-glicemia-facil-text'],
    cardSurfaces,
  ),
  // Link under the pointer.
  ...on(['primary'], cardSurfaces),
  ...on(['error'], cardSurfaces),
  // Includes text selection, which uses "primary" and "on-primary".
  ['on-primary', 'primary'],
  ['on-primary-container', 'primary-container'],
  ['on-secondary', 'secondary'],
  ['on-secondary-container', 'secondary-container'],
  ['on-tertiary', 'tertiary'],
  ['on-tertiary-container', 'tertiary-container'],
  ['on-error', 'error'],
  ['on-error-container', 'error-container'],
  ['inverse-on-surface', 'inverse-surface'],
  ['inverse-primary', 'inverse-surface'],
];

/** Large text and indicators (focus ring, control borders): 3:1. */
const indicatorPairs: Pair[] = [...on(['primary'], allSurfaces), ...on(['outline'], cardSurfaces)];

describe('themes', () => {
  it('declares dark as the default and light by attribute, each with its color-scheme', () => {
    expect(dark.get('color-scheme')).toBe('dark');
    expect(lightOverrides.get('color-scheme')).toBe('light');
    expect(color(themes.dark, 'surface')).toBe('#1a120e');
    expect(color(themes.light, 'surface')).toBe('#fff8f6');
  });

  it('declares every colour in both themes', () => {
    expect(colorNames(lightOverrides)).toEqual(colorNames(dark));
  });

  it('never follows the system preference', () => {
    expect(declarations.flatMap((item) => item.atRules).join()).not.toContain('color-scheme');
  });
});

describe.each(Object.entries(themes))('contrast in the %s theme', (_name, tokens) => {
  it.each(textPairs)('text %s on %s reaches 4.5:1', (foreground, background) => {
    expect(contrast(color(tokens, foreground), color(tokens, background))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each(indicatorPairs)('indicator %s on %s reaches 3:1', (foreground, background) => {
    expect(contrast(color(tokens, foreground), color(tokens, background))).toBeGreaterThanOrEqual(
      3,
    );
  });
});

describe('adjustments to the mockup (ADR 004)', () => {
  it('computes the WCAG ratio', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#777777')).toBe(1);
    expect(() => contrast('red', '#ffffff')).toThrow('Not a six digit hex colour');
  });

  it.each([
    ['#d97745', '#fff8f6'],
    ['#e6b87d', '#fff1eb'],
    ['#e8a0a6', '#fff1eb'],
    ['#5fd7e5', '#fff1eb'],
    ['#d97745', '#3d332e'],
    ['#ffffff', '#d97745'],
  ])('rejects the mockup pair %s on %s', (foreground, background) => {
    expect(contrast(foreground, background)).toBeLessThan(4.5);
  });

  it.each([
    ['light', 'accent-text', '#994618'],
    ['light', 'app-com-deus-text', '#7d5316'],
    ['light', 'app-movimentos-de-amor-text', '#8f3f4b'],
    ['light', 'app-glicemia-facil-text', '#006972'],
    ['dark', 'accent-text', '#d97745'],
    ['dark', 'accent-text-on-highest', '#ffb694'],
    ['dark', 'app-com-deus-text', '#e6b87d'],
    ['dark', 'app-movimentos-de-amor-text', '#e8a0a6'],
    ['dark', 'app-glicemia-facil-text', '#5fd7e5'],
  ] as const)('uses in the %s theme the adopted %s', (theme, name, value) => {
    expect(color(themes[theme], name)).toBe(value);
  });

  it('keeps the accent for decoration with the mockup value', () => {
    expect(color(themes.dark, 'accent')).toBe('#d97745');
    expect(color(themes.light, 'accent')).toBe('#d97745');
  });
});
