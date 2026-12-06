// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { readdir, readFile, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from '../src/entry-server.tsx';
import { routes } from '../src/routes.ts';
import { checkDist, LICENCE_FILES } from './check-dist.ts';
import { prerender } from './prerender.ts';
import { createClientBuild, SCRIPT_FILE, writeFileIn } from './test-artifact.ts';

let dist: string;

beforeEach(async () => {
  dist = await createClientBuild();
  await prerender(dist, render);
});

afterEach(async () => {
  await rm(dist, { recursive: true, force: true });
});

async function editPage(file: string, search: string | RegExp, replacement: string) {
  const html = await readFile(join(dist, file), 'utf8');
  const edited = html.replace(search, replacement);
  expect(edited).not.toBe(html);
  await writeFileIn(dist, file, edited);
}

const addToBody = (markup: string, file = 'index.html') =>
  editPage(file, '</body>', `${markup}</body>`);

async function expectViolation(pattern: RegExp) {
  expect((await checkDist(dist)).join('\n')).toMatch(pattern);
}

describe('checkDist', () => {
  it('accepts the pre-rendered artifact', async () => {
    expect(await checkDist(dist)).toEqual([]);
  });

  it('requires every licence text published from public/', async () => {
    const published = await readdir(join('public', 'licenses'));

    expect(LICENCE_FILES).toHaveLength(4);
    expect(published.map((name) => `licenses/${name}`).sort()).toEqual(LICENCE_FILES);
  });

  it.each(LICENCE_FILES)('rejects an artifact without %s', async (file) => {
    await rm(join(dist, file));

    expect(await checkDist(dist)).toEqual([`${file}: licence file is missing`]);
  });

  it.each(LICENCE_FILES)('rejects an empty %s', async (file) => {
    await writeFileIn(dist, file, '\n');

    expect(await checkDist(dist)).toEqual([`${file}: licence file is empty`]);
  });

  it.each([
    ['lost every legal comment', 'export {};\n'],
    ['keeps only other notices', '/*! @license React */\nexport {};\n'],
  ])('rejects scripts that %s', async (_label, script) => {
    await writeFileIn(dist, SCRIPT_FILE, script);

    expect(await checkDist(dist)).toEqual([
      'scripts: no script keeps the "@license Apache-2.0" notice of the icons',
    ]);
  });

  it('does not take a notice outside the scripts for the one of the icons', async () => {
    await writeFileIn(dist, SCRIPT_FILE, 'export {};\n');
    await addToBody('<p>@license Apache-2.0</p>');

    await expectViolation(/no script keeps the "@license Apache-2\.0" notice/);
  });

  it('links the favicon from every page and rejects the artifact without it', async () => {
    for (const route of routes) {
      expect(await readFile(join(dist, route.file), 'utf8')).toContain(
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
      );
    }
    await rm(join(dist, 'favicon.svg'));

    await expectViolation(/index\.html: referenced file is missing: "\/favicon\.svg"/);
  });

  it('accepts anchors, outside links, legal pages and local stylesheets with their files', async () => {
    await addToBody(
      '<a href="#sobre">a</a><a href="/#contato">b</a><a href="/apps/com-deus/">c</a>' +
        '<a href="/com-deus-legal/">d</a><a href="mailto:someone@example.com">e</a>' +
        '<a href="https://github.com/LucianTavares">f</a>',
    );
    await addToBody('<link rel="stylesheet" href="/assets/site.css" />');
    await writeFileIn(dist, 'assets/font.woff2', 'font');
    await writeFileIn(
      dist,
      'assets/site.css',
      '/* url(https://example.com/in-a-comment) */ @font-face { src: url("./font.woff2") }',
    );

    expect(await checkDist(dist)).toEqual([]);
  });

  it.each([
    'AGENTS.md',
    'CLAUDE.md',
    'PLAN.md',
    'docs/history.md',
    'design/mockup.html',
    '.beltcrew/config.json',
    '.claude/settings.json',
    'assets/.secret',
  ])('rejects the management, design or hidden entry %s', async (file) => {
    await writeFileIn(dist, file, 'x');

    await expectViolation(/hidden entry|project management or design entry/);
  });

  it.each(['com-deus-legal/index.html', 'glicemia-facil-legal.html'])(
    'rejects the legal page entry %s',
    async (file) => {
      await writeFileIn(dist, file, '<p>x</p>');

      await expectViolation(/address of a legal page/);
    },
  );

  it('rejects a symbolic link', async () => {
    await symlink(join(dist, 'app-ads.txt'), join(dist, 'copy.txt'));

    await expectViolation(/copy\.txt: not a regular file/);
  });

  it.each([
    '<script src="https://example.com/a.js"></script>',
    '<link rel="stylesheet" href="//example.com/a.css" />',
    '<link rel="preconnect" href="https://example.com" />',
    '<img src="https://example.com/a.png" alt="" />',
    '<img srcset="https://example.com/a.png 2x" alt="" />',
    '<iframe src="https://example.com/"></iframe>',
    '<style>@import "https://example.com/a.css";</style>',
    '<p style="background: url(https://example.com/a.png)">x</p>',
    '<script>load("https://cdn.tailwindcss.com")</script>',
  ])('rejects the external resource in %s', async (markup) => {
    await addToBody(markup);

    await expectViolation(/index\.html: external resource/);
  });

  it.each([
    '@font-face { src: url(https://example.com/a.woff2) }',
    "@import 'https://fonts.googleapis.com/css';",
  ])('rejects the external resource in the stylesheet %s', async (css) => {
    await writeFileIn(dist, 'assets/site.css', css);

    await expectViolation(/assets\/site\.css: external resource/);
  });

  it.each([
    ['index.html', '<img src="data:image/png;base64,AAAA" alt="" />'],
    ['assets/site.css', 'a { background: url("data:image/svg+xml,%3Csvg/%3E") }'],
    ['assets/other.js', 'const image = "data:image/png;base64,AAAA";'],
  ])('rejects an inline image in %s', async (file, content) => {
    if (file === 'index.html') await addToBody(content);
    else await writeFileIn(dist, file, content);

    await expectViolation(/inline \(data URI\) image/);
  });

  it.each([
    '<a href="">x</a>',
    '<a href="#">x</a>',
    '<a href="  ">x</a>',
    '<a href="/#">x</a>',
    '<a href="https://example.com/#">x</a>',
  ])('rejects the empty or placeholder link %s', async (markup) => {
    await addToBody(markup, '404.html');

    await expectViolation(/404\.html: empty or placeholder link/);
  });

  it('rejects a missing route', async () => {
    await rm(join(dist, 'apps/glicemia-facil/index.html'));

    await expectViolation(/route "app-glicemia-facil" was not generated/);
  });

  it.each(['sitemap.xml', 'robots.txt'])('rejects a missing or edited %s', async (file) => {
    await writeFileIn(dist, file, 'other');
    expect(await checkDist(dist)).toEqual([`${file}: content differs from the route table`]);

    await rm(join(dist, file));
    expect(await checkDist(dist)).toEqual([`${file}: file is missing`]);
  });

  it('rejects a page declared in another language', async () => {
    await editPage('en/index.html', '<html lang="en">', '<html lang="pt-BR">');

    await expectViolation(/en\/index\.html: page is not declared as "en"/);
  });

  it('rejects a page without preview image', async () => {
    await editPage('index.html', /<meta property="og:image" [^>]*>/, '');

    await expectViolation(/index\.html: page has no preview image of the site/);
  });

  it('rejects an artifact without the file of a preview image', async () => {
    await rm(join(dist, 'og/glicemia-facil.png'));

    await expectViolation(/referenced file is missing: "\/og\/glicemia-facil\.png"/);
  });

  it('rejects an artifact without a screenshot', async () => {
    await rm(join(dist, 'src/assets/apps/com-deus/pt-BR/screen-2.webp'));

    await expectViolation(/referenced file is missing: ".*screen-2\.webp"/);
  });

  it.each([
    ['empty main content', '<main> </main>'],
    ['no main content', ''],
  ])('rejects a route with %s, even with header and footer', async (_label, replacement) => {
    await editPage('apps/com-deus/index.html', /<main[^>]*>.*<\/main>/s, replacement);

    await expectViolation(/apps\/com-deus\/index\.html: page has no content/);
  });

  it('rejects a route without title', async () => {
    await editPage('404.html', /<title>.*<\/title>/, '<title> </title>');

    await expectViolation(/404\.html: page has no title/);
  });

  it('rejects a page generated for another route', async () => {
    await editPage('404.html', 'data-route="not-found"', 'data-route="home"');

    await expectViolation(/404\.html: page is not marked as route "not-found"/);
  });

  it.each([
    '<script src="/assets/missing.js"></script>',
    '<img src="missing.png" alt="" />',
    '<a href="/apps/unknown/">x</a>',
    '<a href="/apps/com-deus">without trailing slash</a>',
  ])('rejects the missing referenced file in %s', async (markup) => {
    await addToBody(markup);

    await expectViolation(/referenced file is missing/);
  });

  it('rejects a file referenced by a stylesheet and absent', async () => {
    await writeFileIn(dist, 'assets/site.css', '@font-face { src: url(./missing.woff2) }');

    await expectViolation(/assets\/site\.css: referenced file is missing/);
  });

  it.each([
    ['with a trailing newline', (text: string) => `${text}\n`],
    ['with other content', (text: string) => text.replace('DIRECT', 'RESELLER')],
    ['empty', () => ''],
  ])('rejects app-ads.txt %s', async (_label, change) => {
    const original = await readFile(join(dist, 'app-ads.txt'), 'utf8');
    await writeFileIn(dist, 'app-ads.txt', change(original));

    await expectViolation(/app-ads\.txt: content differs/);
  });

  it('rejects an artifact without app-ads.txt', async () => {
    await rm(join(dist, 'app-ads.txt'));

    await expectViolation(/app-ads\.txt: file is missing/);
  });
});

describe('check-dist command', () => {
  const run = (dir: string) =>
    spawnSync(process.execPath, ['scripts/check-dist.ts', dir], { encoding: 'utf8' });

  it('exits with zero for a valid artifact', () => {
    const result = run(dist);

    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  it('exits with an error and names the violation', async () => {
    await rm(join(dist, 'app-ads.txt'));

    const result = run(dist);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('app-ads.txt: file is missing');
  });

  it('exits with an error when there is no artifact', () => {
    expect(run(join(dist, 'absent')).status).toBe(1);
  });
});
