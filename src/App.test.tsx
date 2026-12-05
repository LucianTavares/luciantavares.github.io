import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { getContent } from './content';
import { type Route, routes } from './routes';

const content = getContent('pt-BR');
const route = (id: string) => routes.find((candidate) => candidate.id === id) as Route;

describe('App', () => {
  it.each([
    ['home', 'Lucian Tavares'],
    ['app-com-deus', 'Com Deus'],
    ['app-movimentos-de-amor', 'Movimentos de Amor'],
    ['app-glicemia-facil', 'Glicemia Fácil'],
    ['not-found', 'Página não encontrada'],
  ])('renders the heading of %s inside the main landmark', (id, heading) => {
    render(<App route={route(id)} content={content} />);

    const found = within(screen.getByRole('main')).getByRole('heading', { level: 1 });
    expect(found.textContent).toBe(heading);
  });

  it('offers a way back to the Home page only on the not found page', () => {
    const { unmount } = render(<App route={route('not-found')} content={content} />);
    expect(screen.getByRole('link', { name: content.notFound.homeLink }).getAttribute('href')).toBe(
      '/',
    );
    unmount();

    render(<App route={route('home')} content={content} />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('renders markup characters in the content as plain text', () => {
    const heading = '<img src=x> & "quotes"';
    const { container } = render(
      <App route={route('home')} content={{ ...content, home: { ...content.home, heading } }} />,
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(heading);
    expect(container.querySelector('img')).toBeNull();
  });
});
