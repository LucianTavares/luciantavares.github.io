// Simulated evidence (jsdom): roles, names and markup. Looks are only proven in a real browser.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { appIds } from '../content/apps';
import { Badge, BadgeDot } from './Badge';
import { Button, IconButton } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';
import { type IconName, iconPaths } from './icon-paths';
import { Heading, Label, Text } from './Typography';

const iconNames = Object.keys(iconPaths) as IconName[];

describe('Icon', () => {
  it('offers the icons of the mockup, plus close and dark theme', () => {
    expect(iconNames.sort()).toEqual([
      'arrow_back',
      'arrow_outward',
      'close',
      'dark_mode',
      'favorite',
      'info',
      'light_mode',
      'menu',
      'menu_book',
      'monitoring',
      'picture_as_pdf',
      'shop',
    ]);
  });

  it.each(iconNames)('draws %s as an SVG hidden from assistive technology', (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(svg?.getAttribute('viewBox')).toBe('0 -960 960 960');
    expect(svg?.getAttribute('fill')).toBe('currentColor');
    expect(svg?.querySelector('path')?.getAttribute('d')).toMatch(/^[Mm][\d\sA-Za-z.-]+Z$/);
    // No text: a failed icon never shows its name.
    expect(container.textContent).toBe('');
  });

  it('has a different drawing for each name', () => {
    expect(new Set(Object.values(iconPaths)).size).toBe(iconNames.length);
  });
});

describe('Button', () => {
  it.each(['primary', 'secondary'] as const)('is a link when it has an address (%s)', (variant) => {
    render(
      <Button variant={variant} href="/#apps" icon="shop">
        label
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'label' });

    expect(link.getAttribute('href')).toBe('/#apps');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(link.textContent).toBe('label');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('is a button that does not submit forms when it has no address', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>label</Button>);
    const button = screen.getByRole('button', { name: 'label' });

    expect(button.getAttribute('type')).toBe('button');
    expect(button.hasAttribute('href')).toBe(false);
    expect(button.querySelector('svg')).toBeNull();
    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('passes link attributes through', () => {
    render(
      <Button href="https://example.org/" target="_blank" rel="noreferrer">
        label
      </Button>,
    );
    const link = screen.getByRole('link');

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer');
  });

  it('looks different in each variant', () => {
    render(
      <>
        <Button variant="primary">one</Button>
        <Button variant="secondary">two</Button>
      </>,
    );
    const [one, two] = screen.getAllByRole('button');

    expect(one?.className).not.toBe(two?.className);
  });
});

describe('IconButton', () => {
  it('takes its accessible name from the label, with no visible text of its own', async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="name of the action" aria-expanded={false} onClick={onClick}>
        <Icon name="menu" />
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'name of the action' });

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.textContent).toBe('');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Badge', () => {
  it.each(['neutral', 'accent'] as const)('shows only the given text (%s)', (variant) => {
    const { container } = render(<Badge variant={variant}>01</Badge>);

    expect(container.textContent).toBe('01');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('has a decorative dot, hidden from assistive technology', () => {
    const { container } = render(<BadgeDot />);

    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
    expect(container.textContent).toBe('');
  });
});

describe('Card', () => {
  it('is a static article by default', () => {
    const { container } = render(<Card>content</Card>);

    expect(screen.getByRole('article').textContent).toBe('content');
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.querySelector('footer')).toBeNull();
  });

  it.each(appIds)('keeps its actions in a footer that is not a page landmark (%s)', (app) => {
    const { container } = render(
      <Card app={app} footer={<Button href="/apps/">action</Button>}>
        content
      </Card>,
    );
    const article = screen.getByRole('article');

    expect(article.querySelector('footer a')?.textContent).toBe('action');
    expect(article.textContent).toBe('contentaction');
    // A footer inside an article is not the "contentinfo" landmark of the page.
    expect(container.querySelector('footer')?.closest('article')).toBe(article);
  });

  it('is one single link, named by its content, when the whole card goes somewhere', () => {
    render(
      <Card href="mailto:someone@example.org">
        <Label tone="primary">kind</Label> <span>address</span>
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'kind address' });

    expect(link.getAttribute('href')).toBe('mailto:someone@example.org');
    expect(screen.queryByRole('article')).toBeNull();
  });
});

describe('Typography', () => {
  it.each([1, 2, 3] as const)('keeps the level %i of a heading apart from its size', (level) => {
    render(
      <Heading level={level} size="title-md" id="section">
        title
      </Heading>,
    );

    expect(screen.getByRole('heading', { level, name: 'title' }).id).toBe('section');
  });

  it('keeps the highlighted word inside the heading, as emphasis', () => {
    render(
      <Heading level={1} size="display">
        before <em>word</em>
      </Heading>,
    );
    const heading = screen.getByRole('heading', { name: 'before word' });

    expect(heading.querySelector('em')?.textContent).toBe('word');
  });

  it('renders running text as a paragraph and a label as inline text', () => {
    const { container } = render(
      <>
        <Text size="body-lg" tone="muted">
          paragraph
        </Text>
        <Label>index</Label>
      </>,
    );

    expect(screen.getByRole('paragraph').textContent).toBe('paragraph');
    expect(container.querySelector('span')?.textContent).toBe('index');
    expect(container.textContent).toBe('paragraphindex');
  });
});
