// Renders every route into the client build, using its `index.html` as template (ADR 001).
// Usage: node scripts/prerender.ts [distDir] [rendererModule]
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { RenderedPage } from '../src/entry-server.tsx';
import { type Route, routes } from '../src/routes.ts';
import { seoFiles } from './seo-files.ts';

export type Render = (route: Route) => Promise<RenderedPage>;

/** Replaces a marker that must appear exactly once in the template. */
function replaceMarker(template: string, marker: string, value: string): string {
  const parts = template.split(marker);
  if (parts.length !== 2) {
    throw new Error(`Template must contain "${marker}" exactly once, found ${parts.length - 1}`);
  }
  return parts.join(value);
}

export function fillTemplate(template: string, page: RenderedPage): string {
  const markers: [string, string][] = [
    ['<html lang="pt-BR">', `<html lang="${page.lang}">`],
    ['<!--app-head-->', page.head],
    ['data-route=""', `data-route="${page.routeId}" data-year="${page.year}"`],
    // Last, so that rendered content is never searched for markers.
    ['<!--app-html-->', page.html],
  ];
  return markers.reduce((html, [marker, value]) => replaceMarker(html, marker, value), template);
}

/** Fonts of the text seen first. Fetched early, they do not move the page when they arrive. */
const FIRST_FONTS = [
  'playfair-latin-opsz-normal',
  'playfair-latin-opsz-italic',
  'poppins-latin-400-normal',
  'poppins-latin-500-normal',
  'poppins-latin-600-normal',
  'red-hat-mono-latin-wght-normal',
];

/** One preload per first font, with the hashed name the client build gave to its file. */
export async function fontPreloads(distDir: string): Promise<string> {
  const files = await readdir(join(distDir, 'assets')).catch(() => []);
  return FIRST_FONTS.flatMap((font) =>
    files.filter((file) => file.startsWith(`${font}-`) && file.endsWith('.woff2')),
  )
    .map(
      (file) =>
        `<link rel="preload" as="font" type="font/woff2" href="/assets/${file}" crossorigin />\n    `,
    )
    .join('');
}

export async function prerender(distDir: string, render: Render): Promise<string[]> {
  const source = await readFile(join(distDir, 'index.html'), 'utf8');
  const preloads = await fontPreloads(distDir);
  const template = source.replace('<!--app-head-->', `${preloads}<!--app-head-->`);
  // Everything is rendered before anything is written: a failure leaves no partial site.
  const pages: { file: string; html: string }[] = [];
  for (const route of routes) {
    pages.push({ file: route.file, html: fillTemplate(template, await render(route)) });
  }
  const extra = seoFiles();
  for (const { file, content } of [
    ...pages.map(({ file, html }) => ({ file, content: html })),
    ...extra,
  ]) {
    const target = join(distDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  return [...pages, ...extra].map((output) => output.file);
}

if (import.meta.main) {
  const [distDir = 'dist', renderer = '.ssr/entry-server.js'] = process.argv.slice(2);
  // React is loaded by Node here, so its build is chosen at run time.
  process.env.NODE_ENV = 'production';
  try {
    const { render } = (await import(pathToFileURL(resolve(renderer)).href)) as { render: Render };
    const files = await prerender(distDir, render);
    console.log(`Pre-rendered ${files.length} files: ${files.join(', ')}`);
  } catch (error) {
    console.error('Pre-rendering failed:', error);
    process.exitCode = 1;
  }
}
