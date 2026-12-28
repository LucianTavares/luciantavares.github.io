// Refreshes the BeltCrew presentation from its repository: the PDF, one PNG per page and the text of
// each page. Needs poppler-utils. Nothing is replaced unless every step succeeds.
// Usage: node scripts/sync-presentation.ts
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const SOURCE =
  'https://raw.githubusercontent.com/LucianTavares/beltcrew/main/docs/apresentacao/beltcrew-apresentacao.pdf';
const PDF = 'public/beltcrew/beltcrew-visao-de-produto.pdf';
const IMAGES = 'src/assets/beltcrew';
const TEXTS = 'src/content/slide-texts.json';

export type Run = (command: string, args: string[]) => Promise<string>;

const run: Run = async (command, args) => (await promisify(execFile)(command, args)).stdout;

/** The text of a page as one line, without the page number printed on the slide. */
export const pageText = (raw: string, page: number) =>
  raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && line !== String(page))
    .join(' ');

export async function syncPresentation(root = '.', load = fetch, exec = run) {
  const response = await load(SOURCE);
  if (!response.ok) throw new Error(`Download failed with status ${response.status}: ${SOURCE}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Not a PDF: ${SOURCE}`);

  const work = await mkdtemp(join(tmpdir(), 'presentation-'));
  try {
    const pdf = join(work, 'source.pdf');
    await writeFile(pdf, bytes);
    const scale = ['-scale-to-x', '1600', '-scale-to-y', '900'];
    await exec('pdftoppm', ['-png', ...scale, pdf, join(work, 'page')]);
    // pdftoppm pads the page number to the same width, so the names sort in page order.
    const pages = (await readdir(work)).filter((name) => name.endsWith('.png')).sort();
    if (!pages.length) throw new Error('The PDF has no pages');

    const texts: string[] = [];
    for (let page = 1; page <= pages.length; page += 1) {
      const range = ['-f', String(page), '-l', String(page)];
      texts.push(pageText(await exec('pdftotext', [...range, pdf, '-']), page));
    }

    const images = join(root, IMAGES);
    await rm(images, { recursive: true, force: true });
    await mkdir(images, { recursive: true });
    for (const [index, name] of pages.entries()) {
      const target = `slide-${String(index + 1).padStart(2, '0')}.png`;
      await copyFile(join(work, name), join(images, target));
    }
    await copyFile(pdf, join(root, PDF));
    await writeFile(join(root, TEXTS), `${JSON.stringify(texts, null, 2)}\n`);
    return pages.length;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

if (import.meta.main) console.log(`Presentation updated: ${await syncPresentation()} slides`);
