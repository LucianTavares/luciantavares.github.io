// The favicon is a file of its own, outside the stylesheets: it is checked against the tokens here.
// How it looks in the tab is only proven in a real browser.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCss } from './test-css';

const source = readFileSync('public/favicon.svg', 'utf8');
// A malformed file becomes a "parsererror" document, which fails the checks below.
const document = new DOMParser().parseFromString(source, 'image/svg+xml');

const dark = (name: string) =>
  parseCss(readFileSync('src/styles/tokens.css', 'utf8')).find(
    (item) => item.selector === ':root' && item.property === name,
  )?.value;

describe('favicon', () => {
  it('is a square SVG made only of shapes, needing no font or other file', () => {
    expect(document.documentElement.localName).toBe('svg');
    expect(document.documentElement.getAttribute('viewBox')).toBe('0 0 32 32');
    expect([...document.documentElement.children].map((child) => child.localName)).toEqual([
      'title',
      'rect',
      'path',
    ]);
    expect(source).not.toMatch(/font-|href|url\(|<style|<script|data:/i);
  });

  it('draws the monogram in the accent colour over the dark surface', () => {
    expect(document.querySelector('path')?.getAttribute('fill')).toBe(dark('--color-accent'));
    expect(document.querySelector('rect')?.getAttribute('fill')).toBe(dark('--color-surface'));
  });

  it('is linked by the template of every page', () => {
    expect(readFileSync('index.html', 'utf8')).toContain(
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
    );
  });
});
