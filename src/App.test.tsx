import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { getContent } from './content';
import type { SiteContent } from './content/types';
import { type Route, routes } from './routes';

const content = getContent('pt-BR');
const route = (id: string) => routes.find((candidate) => candidate.id === id) as Route;
const page = (id: string, source: SiteContent = content) => (
  <App route={route(id)} content={source} buildYear={2030} />
);

describe('App', () => {
  it.each([
    ['home', 'Lucian Tavares'],
    ['app-com-deus', 'Com Deus'],
    ['app-movimentos-de-amor', 'Movimentos de Amor'],
    ['app-glicemia-facil', 'Glicemia Fácil'],
    ['not-found', 'Página não encontrada'],
  ])('renders the heading of %s inside the main landmark', (id, heading) => {
    render(page(id));

    const found = within(screen.getByRole('main')).getByRole('heading', { level: 1 });
    expect(found.textContent).toBe(heading);
  });

  it('shows the five sections of the Home page with their titles only', () => {
    render(page('home'));
    const sections = within(screen.getByRole('main')).getAllByRole('region');

    expect(sections.map((section) => section.id)).toEqual([
      'sobre',
      'apps',
      'opensource',
      'trajetoria',
      'contato',
    ]);
    expect(sections.map((section) => section.textContent)).toEqual([
      'Sobre',
      'Apps',
      'Open Source',
      'Trajetória',
      'Contato',
    ]);
    for (const section of sections) {
      expect(within(section).getByRole('heading', { level: 2 })).toBeDefined();
    }
  });

  it.each([
    ['app-com-deus', 'Com Deus'],
    ['app-movimentos-de-amor', 'Movimentos de Amor'],
    ['app-glicemia-facil', 'Glicemia Fácil'],
  ])('shows nothing but the name on %s', (id, name) => {
    render(page(id));

    expect(screen.getByRole('main').textContent).toBe(name);
  });

  it('offers a way back to the Home page in the content of the not found page', () => {
    const { unmount } = render(page('not-found'));
    const back = within(screen.getByRole('main')).getByRole('link', {
      name: content.notFound.homeLink,
    });
    expect(back.getAttribute('href')).toBe('/');
    expect(back.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    unmount();

    render(page('home'));
    expect(within(screen.getByRole('main')).queryByRole('link')).toBeNull();
  });

  it('renders markup characters in the content as plain text', () => {
    const heading = '<img src=x> & "quotes"';
    const { container } = render(page('home', { ...content, home: { ...content.home, heading } }));

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(heading);
    expect(container.querySelector('img')).toBeNull();
  });
});
