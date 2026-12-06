import { describe, expect, it } from 'vitest';
import {
  addressIn,
  findRouteById,
  findRouteByPath,
  legalPaths,
  type Route,
  routes,
} from './routes';

describe('route table', () => {
  it('matches the addresses and output files of ADR 001 and ADR 003', () => {
    expect(routes.map((route) => [route.lang, route.path, route.file])).toEqual([
      ['pt-BR', '/', 'index.html'],
      ['pt-BR', '/apps/com-deus/', 'apps/com-deus/index.html'],
      ['pt-BR', '/apps/movimentos-de-amor/', 'apps/movimentos-de-amor/index.html'],
      ['pt-BR', '/apps/glicemia-facil/', 'apps/glicemia-facil/index.html'],
      ['en', '/en/', 'en/index.html'],
      ['en', '/en/apps/com-deus/', 'en/apps/com-deus/index.html'],
      ['en', '/en/apps/movimentos-de-amor/', 'en/apps/movimentos-de-amor/index.html'],
      ['en', '/en/apps/glicemia-facil/', 'en/apps/glicemia-facil/index.html'],
      ['pt-BR', null, '404.html'],
    ]);
  });

  it('takes no reserved address', () => {
    for (const route of routes) {
      for (const address of [route.path, `/${route.file}`]) {
        expect([...legalPaths, '/app-ads.txt'].some((path) => address?.startsWith(path))).toBe(
          false,
        );
      }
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
    ['/en', 'en-home'],
    ['/en/apps/glicemia-facil/', 'en-app-glicemia-facil'],
    ['/apps/', 'not-found'],
    ['/apps/com-deus/extra/', 'not-found'],
    ['/en/a/b', 'not-found'],
    ['', 'home'],
  ])('resolves the development address "%s" to %s', (path, id) => {
    expect(findRouteByPath(path).id).toBe(id);
  });

  it.each([
    ['home', 'en', '/en/'],
    ['en-home', 'pt-BR', '/'],
    ['app-com-deus', 'en', '/en/apps/com-deus/'],
    ['en-app-glicemia-facil', 'pt-BR', '/apps/glicemia-facil/'],
    ['not-found', 'en', '/en/'],
  ] as const)('finds the equivalent of %s in %s', (id, lang, path) => {
    expect(addressIn(findRouteById(id) as Route, lang)).toBe(path);
  });
});
