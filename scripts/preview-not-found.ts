// `vite preview` with `appType: 'mpa'` answers unknown addresses with an empty 404. GitHub Pages
// answers them with `404.html`, so preview does the same.
import { readFileSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';

function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
}

function requestedFile(distDir: string, url: string): string | undefined {
  try {
    return join(distDir, decodeURIComponent(url.replace(/[?#].*$/, '')));
  } catch {
    return undefined;
  }
}

export function notFoundPage(distDir: string) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return next();
    const file = requestedFile(distDir, request.url ?? '/');
    if (file !== undefined && isFile(file)) return next();
    const page = join(distDir, '404.html');
    if (!isFile(page)) return next();
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(request.method === 'HEAD' ? undefined : readFileSync(page));
  };
}

export function previewNotFound(): Plugin {
  return {
    name: 'preview-not-found',
    configurePreviewServer(server) {
      const distDir = resolve(server.config.root, server.config.build.outDir);
      // Returned hook: runs after static files and trailing slash rewrites were handled.
      return () => {
        server.middlewares.use(notFoundPage(distDir));
      };
    },
  };
}
