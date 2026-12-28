// @vitest-environment node
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pageText, type Run, syncPresentation } from './sync-presentation.ts';

let root: string;
const old = () => join(root, 'src/assets/beltcrew/old.png');
const reply =
  (body: string, status = 200) =>
  async () =>
    new Response(body, { status });

/** Stands in for poppler: the tools are not installed where the tests run in CI. */
const poppler =
  (pages: number): Run =>
  async (command, args) => {
    if (command === 'pdftotext') return `Title ${args[1]}\n\n  body  \n${args[1]}\n\f`;
    const prefix = args.at(-1);
    for (let page = 1; page <= pages; page += 1) {
      await writeFile(`${prefix}-${String(page).padStart(2, '0')}.png`, `image ${page}`);
    }
    return '';
  };

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sync-test-'));
  for (const folder of ['src/assets/beltcrew', 'src/content', 'public/beltcrew']) {
    await mkdir(join(root, folder), { recursive: true });
  }
  await writeFile(old(), 'old');
});
afterEach(() => rm(root, { recursive: true, force: true }));

describe('presentation sync', () => {
  it('replaces the PDF, the images and the texts', async () => {
    expect(await syncPresentation(root, reply('%PDF-new'), poppler(11))).toBe(11);

    const images = await readdir(join(root, 'src/assets/beltcrew'));
    expect(images).toHaveLength(11);
    expect(images).not.toContain('old.png');
    expect(await readFile(join(root, 'src/assets/beltcrew/slide-11.png'), 'utf8')).toBe('image 11');
    const texts = JSON.parse(await readFile(join(root, 'src/content/slide-texts.json'), 'utf8'));
    expect(texts).toHaveLength(11);
    expect(texts[1]).toBe('Title 2 body');
    const pdf = join(root, 'public/beltcrew/beltcrew-visao-de-produto.pdf');
    expect(await readFile(pdf, 'utf8')).toBe('%PDF-new');
  });

  it.each([
    ['the download fails', reply('', 404), poppler(1), 'status 404'],
    ['the file is not a PDF', reply('<html>'), poppler(1), 'Not a PDF'],
    ['the PDF has no pages', reply('%PDF-'), poppler(0), 'no pages'],
  ])('keeps what is there when %s', async (_, load, exec, message) => {
    await expect(syncPresentation(root, load, exec)).rejects.toThrow(message);
    expect(existsSync(old())).toBe(true);
  });

  it('drops blank lines and the printed page number from the text', () => {
    expect(pageText('A\n\n8\nB 8\n\f', 8)).toBe('A B 8');
  });
});
