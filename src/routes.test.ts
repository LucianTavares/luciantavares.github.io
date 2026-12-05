import { describe, expect, it } from 'vitest';
import { findRouteById, findRouteByPath, legalPaths, routes } from './routes';

describe('route table', () => {
  it('matches the addresses and output files of ADR 001', () => {
    expect(routes.map((route) => [route.path, route.file])).toEqual([
      ['/', 'index.html'],
      ['/apps/com-deus/', 'apps/com-deus/index.html'],
      ['/apps/movimentos-de-amor/', 'apps/movimentos-de-amor/index.html'],
      ['/apps/glicemia-facil/', 'apps/glicemia-facil/index.html'],
      [null, '404.html'],
    ]);
  });

  it('takes no reserved address and generates nothing in English', () => {
    const reserved = [...legalPaths, '/app-ads.txt', '/en/'];
    for (const route of routes) {
      for (const address of [route.path, `/${route.file}`]) {
        expect(reserved.some((prefix) => address?.startsWith(prefix))).toBe(false);
      }
      expect(route.lang).toBe('pt-BR');
    }
  });

  it('has unique identifiers, resolvable by identifier', () => {
    expect(new Set(routes.map((route) => route.id)).size).toBe(routes.length);
    for (const route of routes) expect(findRouteById(route.id)).toBe(route);
    expect(findRouteById('unknown')).toBeUndefined();
  });

  it.each([
    ['/', 'home'],
    ['/index.html', 'home'],
    ['/apps/com-deus/', 'app-com-deus'],
    ['/apps/com-deus', 'app-com-deus'],
    ['/apps/com-deus/index.html', 'app-com-deus'],
    ['/apps/', 'not-found'],
    ['/apps/com-deus/extra/', 'not-found'],
    ['/a/b/c', 'not-found'],
    ['', 'home'],
  ])('resolves the development address "%s" to %s', (path, id) => {
    expect(findRouteByPath(path).id).toBe(id);
  });
});
