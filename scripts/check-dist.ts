// Fails the build when the artifact breaks a protection (ADR 001).
// Usage: node scripts/check-dist.ts [distDir]
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { JSDOM } from 'jsdom';
import { SITE_ORIGIN } from '../src/head.ts';
import { legalPaths, routes } from '../src/routes.ts';
import { seoFiles } from './seo-files.ts';

/** Content of the published `/app-ads.txt`, without a trailing newline. */
const APP_ADS = 'google.com, pub-9377610551433063, DIRECT, f08c47fec0942fa0';

/** Licence texts that what the site ships requires to be published with it. */
export const LICENCE_FILES = [
  'licenses/apache-2.0.txt',
  'licenses/ofl-1.1-playfair.txt',
  'licenses/ofl-1.1-poppins.txt',
  'licenses/ofl-1.1-red-hat-mono.txt',
];
/** Notice of the icons, which must survive the minification of the scripts. */
const ICON_NOTICE = '@license Apache-2.0';

const MANAGEMENT_NAMES = ['agents.md', 'claude.md', 'plan.md', 'docs', 'design'];
const FORBIDDEN_HOSTS = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const TEXT_EXTENSIONS = ['.html', '.css', '.js', '.mjs', '.svg', '.json', '.webmanifest'];

/** Attributes through which a page loads something. */
const RESOURCE_ATTRIBUTES: [selector: string, attribute: string][] = [
  ['script', 'src'],
  ['script', 'href'],
  ['link:not([rel~="canonical"]):not([rel~="alternate"])', 'href'],
  ['link', 'imagesrcset'],
  ['base', 'href'],
  ['img', 'src'],
  ['img', 'srcset'],
  ['source', 'src'],
  ['source', 'srcset'],
  ['video', 'src'],
  ['video', 'poster'],
  ['audio', 'src'],
  ['track', 'src'],
  ['iframe', 'src'],
  ['embed', 'src'],
  ['object', 'data'],
  ['input', 'src'],
  ['image', 'href'],
  ['image', 'xlink:href'],
  ['use', 'href'],
  ['use', 'xlink:href'],
];

const isExternal = (reference: string) => /^(https?:)?\/\//i.test(reference);
const hasScheme = (reference: string) => /^[a-z][a-z0-9+.-]*:/i.test(reference);

function cssReferences(css: string): string[] {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const pattern =
    /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]*))\s*\)|@import\s*(?:"([^"]*)"|'([^']*)')/g;
  return [...code.matchAll(pattern)].map((match) => match.slice(1).find((group) => group) ?? '');
}

/** Path inside the artifact that a local reference made by `fromFile` points to. */
function localTarget(reference: string, fromFile: string): string {
  const url = new URL(reference, new URL(fromFile, 'http://artifact.invalid/'));
  const path = decodeURIComponent(url.pathname);
  return path.endsWith('/') ? `${path}index.html` : path;
}

class Artifact {
  readonly violations: string[] = [];
  private readonly files: Set<string>;

  constructor(files: string[]) {
    this.files = new Set(files);
  }

  report(file: string, problem: string) {
    this.violations.push(`${file}: ${problem}`);
  }

  has(file: string) {
    return this.files.has(file);
  }

  requireTarget(reference: string, fromFile: string) {
    let target: string;
    try {
      target = localTarget(reference, fromFile);
    } catch {
      this.report(fromFile, `invalid reference "${reference}"`);
      return;
    }
    if (!this.has(target.slice(1))) {
      this.report(fromFile, `referenced file is missing: "${reference}"`);
    }
  }

  /** Something the page loads: it must be part of the artifact. */
  checkResource(reference: string, fromFile: string) {
    const value = reference.trim();
    if (value === '') this.report(fromFile, 'empty resource reference');
    else if (isExternal(value)) this.report(fromFile, `external resource: "${value}"`);
    else if (!hasScheme(value) && !value.startsWith('#')) this.requireTarget(value, fromFile);
  }

  /** Somewhere the visitor can go. */
  checkLink(reference: string, fromFile: string) {
    const value = reference.trim();
    // An address ending in a bare "#", such as "/#", names no destination either.
    if (value === '' || value.endsWith('#')) {
      this.report(fromFile, `empty or placeholder link: href="${reference}"`);
      return;
    }
    if (isExternal(value) || hasScheme(value) || value.startsWith('#')) return;
    // Legal pages are served by other repositories.
    if (legalPaths.some((path) => value.startsWith(path))) return;
    this.requireTarget(value, fromFile);
  }
}

function elements(root: Document | DocumentFragment): Element[] {
  return [...root.querySelectorAll('*')].flatMap((element) =>
    element.localName === 'template'
      ? [element, ...elements((element as HTMLTemplateElement).content)]
      : [element],
  );
}

function checkHtml(artifact: Artifact, file: string, document: Document) {
  for (const element of elements(document)) {
    if (element.matches('a, area')) {
      for (const name of ['href', 'xlink:href']) {
        const value = element.getAttribute(name);
        if (value !== null) artifact.checkLink(value, file);
      }
    }
    for (const [selector, attribute] of RESOURCE_ATTRIBUTES) {
      const value = element.matches(selector) ? element.getAttribute(attribute) : null;
      if (value === null) continue;
      if (attribute.endsWith('srcset') && !value.trim().startsWith('data:')) {
        for (const candidate of value.split(',')) {
          artifact.checkResource(candidate.trim().split(/\s+/)[0] ?? '', file);
        }
      } else {
        artifact.checkResource(value, file);
      }
    }
    const css = [
      element.getAttribute('style') ?? '',
      element.localName === 'style' ? (element.textContent ?? '') : '',
    ];
    for (const reference of css.flatMap(cssReferences)) artifact.checkResource(reference, file);
  }
}

function checkRoutes(artifact: Artifact, documents: Map<string, Document>) {
  for (const route of routes) {
    const document = documents.get(route.file);
    if (!document) {
      artifact.report(route.file, `route "${route.id}" was not generated`);
      continue;
    }
    if (!document.title.trim()) artifact.report(route.file, 'page has no title');
    const root = document.getElementById('root');
    if (root?.getAttribute('data-route') !== route.id) {
      artifact.report(route.file, `page is not marked as route "${route.id}"`);
    }
    // Header and footer are on every page: only the main content tells that the page has any.
    if (!root?.querySelector('main')?.textContent?.trim()) {
      artifact.report(route.file, 'page has no content');
    }
    if (document.documentElement.getAttribute('lang') !== route.lang) {
      artifact.report(route.file, `page is not declared as "${route.lang}"`);
    }
    if (route.path !== null) checkPreviewImage(artifact, route.file, document);
  }
}

/** The preview image has an absolute address of the site: its file must be in the artifact. */
function checkPreviewImage(artifact: Artifact, file: string, document: Document) {
  const image = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
  if (!image?.startsWith(`${SITE_ORIGIN}/`)) {
    artifact.report(file, 'page has no preview image of the site');
    return;
  }
  artifact.requireTarget(image.slice(SITE_ORIGIN.length), file);
}

async function checkSeoFiles(artifact: Artifact, distDir: string) {
  for (const { file, content } of seoFiles()) {
    if (!artifact.has(file)) artifact.report(file, 'file is missing');
    else if ((await readFile(join(distDir, file), 'utf8')) !== content) {
      artifact.report(file, 'content differs from the route table');
    }
  }
}

/** Returns every violation found. An empty list means the artifact may be published. */
export async function checkDist(distDir: string): Promise<string[]> {
  const entries = await readdir(distDir, { recursive: true, withFileTypes: true });
  const paths = entries.map((entry) => ({
    entry,
    path: relative(distDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'),
  }));
  const files = paths.filter(({ entry }) => entry.isFile()).map(({ path }) => path);
  const artifact = new Artifact(files);

  for (const { entry, path } of paths) {
    const name = entry.name.toLowerCase();
    if (name.startsWith('.')) artifact.report(path, 'hidden entry');
    if (MANAGEMENT_NAMES.includes(name)) {
      artifact.report(path, 'project management or design entry');
    }
    if (name.replace(/\.[^.]*$/, '').endsWith('-legal')) {
      artifact.report(path, 'entry takes the address of a legal page');
    }
    if (!entry.isFile() && !entry.isDirectory()) artifact.report(path, 'not a regular file');
  }

  const documents = new Map<string, Document>();
  let hasIconNotice = false;
  for (const file of files) {
    const extension = extname(file).toLowerCase();
    if (!TEXT_EXTENSIONS.includes(extension)) continue;
    const text = await readFile(join(distDir, file), 'utf8');
    for (const host of FORBIDDEN_HOSTS) {
      if (text.includes(host)) artifact.report(file, `external resource: mentions ${host}`);
    }
    if (/data:image\//i.test(text)) artifact.report(file, 'inline (data URI) image');
    if (['.js', '.mjs'].includes(extension) && text.includes(ICON_NOTICE)) hasIconNotice = true;
    if (extension === '.css') {
      for (const reference of cssReferences(text)) artifact.checkResource(reference, file);
    }
    if (extension === '.html') {
      const { document } = new JSDOM(text).window;
      documents.set(file, document);
      checkHtml(artifact, file, document);
    }
  }
  checkRoutes(artifact, documents);
  await checkSeoFiles(artifact, distDir);

  if (!hasIconNotice) {
    artifact.report('scripts', `no script keeps the "${ICON_NOTICE}" notice of the icons`);
  }
  for (const file of LICENCE_FILES) {
    if (!artifact.has(file)) artifact.report(file, 'licence file is missing');
    else if (!(await readFile(join(distDir, file), 'utf8')).trim()) {
      artifact.report(file, 'licence file is empty');
    }
  }

  if (!artifact.has('app-ads.txt')) {
    artifact.report('app-ads.txt', 'file is missing');
  } else if (!(await readFile(join(distDir, 'app-ads.txt'))).equals(Buffer.from(APP_ADS))) {
    artifact.report('app-ads.txt', 'content differs from the published file');
  }

  return artifact.violations;
}

if (import.meta.main) {
  const [distDir = 'dist'] = process.argv.slice(2);
  try {
    const violations = await checkDist(distDir);
    if (violations.length > 0) {
      console.error(`Artifact rejected (${violations.length}):\n- ${violations.join('\n- ')}`);
      process.exitCode = 1;
    } else {
      console.log(`Artifact "${distDir}" passed every check.`);
    }
  } catch (error) {
    console.error('Artifact check failed:', error);
    process.exitCode = 1;
  }
}
