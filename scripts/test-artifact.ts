// Test support: builds an artifact in a temporary folder from the real template, public folder,
// renderer and pre-rendering step. Only the bundling done by Vite is replaced by a placeholder
// script, which keeps the legal notice the real one must keep.
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const SCRIPT_FILE = 'assets/index-test.js';

export async function writeFileIn(dir: string, file: string, content: string) {
  await mkdir(dirname(join(dir, file)), { recursive: true });
  await writeFile(join(dir, file), content);
}

/** The legal comment of the icons, taken from their source. */
async function iconNotice(): Promise<string> {
  const source = await readFile('src/components/icon-paths.ts', 'utf8');
  return source.slice(0, source.indexOf('\n'));
}

/** The folder a client build would produce, before pre-rendering. */
export async function createClientBuild(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'artifact-'));
  // Vite copies the public folder as it is.
  await cp('public', dir, { recursive: true });
  // Rendered by the tests, the images keep the address of their sources.
  await cp('src/assets', join(dir, 'src/assets'), { recursive: true });
  const template = await readFile('index.html', 'utf8');
  await writeFileIn(
    dir,
    'index.html',
    template.replace('/src/entry-client.tsx', `/${SCRIPT_FILE}`),
  );
  await writeFileIn(dir, SCRIPT_FILE, `${await iconNotice()}\nexport {};\n`);
  return dir;
}
