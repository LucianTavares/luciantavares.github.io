// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from '../src/entry-server.tsx';
import { fillTemplate, prerender } from './prerender.ts';
import { createClientBuild, writeFileIn } from './test-artifact.ts';

let dist: string;

beforeEach(async () => {
  dist = await createClientBuild();
});

afterEach(async () => {
  await rm(dist, { recursive: true, force: true });
});

const read = (file: string) => readFile(join(dist, file), 'utf8');
const year = new Date().getFullYear();

describe('prerender', () => {
  it('writes every page of the route table, the sitemap and robots.txt', async () => {
    const files = await prerender(dist, render);

    expect(files).toEqual([
      'index.html',
      'apps/com-deus/index.html',
      'apps/movimentos-de-amor/index.html',
      'apps/glicemia-facil/index.html',
      'en/index.html',
      'en/apps/com-deus/index.html',
      'en/apps/movimentos-de-amor/index.html',
      'en/apps/glicemia-facil/index.html',
      '404.html',
      'sitemap.xml',
      'robots.txt',
    ]);
    expect(await read('en/index.html')).toContain('<html lang="en">');
    expect(await read('robots.txt')).toContain('Sitemap: ');
    const home = await read('index.html');
    expect(home).toContain('<html lang="pt-BR">');
    expect(home).toContain('<title>Lucian Tavares | Backend Engineer</title>');
    expect(home).toContain(`<div id="root" data-route="home" data-year="${year}">`);
    expect(home).toMatch(
      /<main id="conteudo"[^>]*>.*<h1[^>]*>Transformo complexidade em software <em>confiável\.<\/em>/s,
    );
    for (const id of ['sobre', 'trajetoria', 'contato']) expect(home).toContain(`id="${id}"`);
    expect(home).toContain(`© ${year} Lucian Tavares`);
    const app = await read('apps/glicemia-facil/index.html');
    expect(app).toMatch(/<h1[^>]*>Glicemia Fácil<\/h1>/);
    expect(app).toContain('href="https://luciantavares.github.io/apps/glicemia-facil/"');
    const notFound = await read('404.html');
    expect(notFound).toContain('data-route="not-found"');
    expect(notFound).toMatch(/<a href="\/"[^>]*>.*Voltar para a página inicial<\/a>/s);
  });

  it('preloads in every page the fonts of the first text, and no other file', async () => {
    for (const file of [
      'poppins-latin-400-normal-abc.woff2',
      'poppins-latin-ext-400-normal-def.woff2',
      'playfair-latin-opsz-italic-ghi.woff2',
    ]) {
      await writeFileIn(dist, `assets/${file}`, 'font');
    }

    await prerender(dist, render);

    const preloaded = [
      ...(await read('en/index.html')).matchAll(/rel="preload"[^>]*href="([^"]+)"/g),
    ];
    expect(preloaded.map((match) => match[1])).toEqual([
      '/assets/playfair-latin-opsz-italic-ghi.woff2',
      '/assets/poppins-latin-400-normal-abc.woff2',
    ]);
  });

  it('writes nothing when one route fails', async () => {
    const template = await read('index.html');

    await expect(
      prerender(dist, async (route) => {
        if (route.id === 'not-found') throw new Error('boom');
        return render(route);
      }),
    ).rejects.toThrow('boom');

    expect(await read('index.html')).toBe(template);
    expect(await readdir(dist)).not.toContain('apps');
  });

  it('does not interpret replacement patterns or markers found in rendered content', () => {
    const template =
      '<html lang="pt-BR"><head><!--app-head--></head><div data-route=""><!--app-html--></div>';

    const html = fillTemplate(template, {
      lang: 'pt-BR',
      routeId: 'home',
      year: 2030,
      head: "<title>$& $' </title>",
      html: '<!--app-head--> data-route="" $1',
    });

    expect(html).toBe(
      '<html lang="pt-BR"><head><title>$& $\' </title></head>' +
        '<div data-route="home" data-year="2030"><!--app-head--> data-route="" $1</div>',
    );
  });

  it.each(['<!--app-head-->', '<!--app-html-->', 'data-route=""', '<html lang="pt-BR">'])(
    'fails when the template lacks %s',
    async (marker) => {
      await writeFileIn(dist, 'index.html', (await read('index.html')).replace(marker, ''));

      await expect(prerender(dist, render)).rejects.toThrow('exactly once');
    },
  );
});

describe('prerender command', () => {
  async function run(renderer: string) {
    await writeFileIn(dist, 'renderer.mjs', renderer);
    return spawnSync(process.execPath, ['scripts/prerender.ts', dist, join(dist, 'renderer.mjs')], {
      encoding: 'utf8',
    });
  }

  const page = "({ lang: route.lang, routeId: route.id, year: 2030, head: '', html: 'ok' })";

  it('exits with zero when every route renders', async () => {
    const result = await run(`export const render = async (route) => ${page};`);

    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    expect(await read('404.html')).toContain('data-route="not-found" data-year="2030">ok</div>');
  });

  it('exits with an error when a route fails to render', async () => {
    const result = await run(
      `export const render = async (route) => { if (route.id === 'app-com-deus') throw new Error('boom'); return ${page}; };`,
    );

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('boom');
  });

  it('exits with an error when the renderer is missing', () => {
    const result = spawnSync(process.execPath, ['scripts/prerender.ts', dist, join(dist, 'none')]);

    expect(result.status).toBe(1);
  });
});
