// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('app-ads.txt', () => {
  it('is byte for byte the file published today', () => {
    const file = readFileSync('public/app-ads.txt');

    // 58 bytes, no trailing newline.
    expect(file.length).toBe(58);
    expect(file.toString('utf8')).toBe(
      'google.com, pub-9377610551433063, DIRECT, f08c47fec0942fa0',
    );
  });
});
