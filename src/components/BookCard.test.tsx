import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { sampleBooks } from '../test/fixtures';
import { renderWithRouter } from '../test/renderWithRouter';
import BookCard from './BookCard';

describe('BookCard', () => {
  it('shows the title as a link, the author and the availability', () => {
    renderWithRouter(<BookCard book={sampleBooks[0]} />);
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/books/1');
    expect(screen.getByText('Frank Herbert')).toBeInTheDocument();
    expect(screen.getByText('Borrowed')).toBeInTheDocument();
  });

  it('renders no buttons when no actions are provided', () => {
    renderWithRouter(<BookCard book={sampleBooks[1]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders the actions supplied by the page using the card', () => {
    renderWithRouter(<BookCard book={sampleBooks[1]} actions={<button type="button">Delete</button>} />);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });
});
