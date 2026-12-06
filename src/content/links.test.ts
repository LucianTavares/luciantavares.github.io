// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('source of the e-mail and profile addresses', () => {
  it('is a single file: no other source writes them', () => {
    const writers = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .map((path) => join('src', path).replaceAll('\\', '/'))
      .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path))
      .filter((path) =>
        /mailto:|linkedin\.com|github\.com\/LucianTavares/i.test(readFileSync(path, 'utf8')),
      );

    expect(writers).toEqual(['src/content/links.ts']);
  });
});
