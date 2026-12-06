// @vitest-environment node
import { rm } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notFoundPage } from './preview-not-found.ts';
import { createClientBuild, writeFileIn } from './test-artifact.ts';

let dist: string;

beforeEach(async () => {
  dist = await createClientBuild();
  await writeFileIn(dist, '404.html', 'not found page');
});

afterEach(async () => {
  await rm(dist, { recursive: true, force: true });
});

// Simulated request and response: the real preview server is only exercised manually.
function request(url: string, method = 'GET') {
  const response = { statusCode: 200, setHeader: vi.fn(), end: vi.fn() };
  const next = vi.fn();
  notFoundPage(dist)(
    { url, method } as IncomingMessage,
    response as unknown as ServerResponse,
    next,
  );
  return { response, next };
}

describe('preview not found page', () => {
  it.each(['/missing', '/a/b/c/', '/apps/unknown/?q=1', '/%E0%A4%A'])(
    'answers %s with 404.html and status 404',
    (url) => {
      const { response, next } = request(url);

      expect(next).not.toHaveBeenCalled();
      expect(response.statusCode).toBe(404);
      expect(String(response.end.mock.calls[0]?.[0])).toBe('not found page');
    },
  );

  it.each(['/index.html', '/app-ads.txt?x=1'])('leaves the existing file %s alone', (url) => {
    expect(request(url).next).toHaveBeenCalled();
  });

  it('leaves other methods alone', () => {
    expect(request('/missing', 'POST').next).toHaveBeenCalled();
  });

  it('leaves the request alone when there is no 404.html', async () => {
    await rm(`${dist}/404.html`);

    expect(request('/missing').next).toHaveBeenCalled();
  });
});
