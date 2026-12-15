import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { sampleBooks } from '../test/fixtures';
import BookCover, { getBookCoverUrl } from './BookCover';

describe('BookCover', () => {
  it('builds an Open Library cover URL from the book ISBN when no custom coverUrl is set', () => {
    expect(getBookCoverUrl(sampleBooks[0], 'sm')).toBe(
      'https://covers.openlibrary.org/b/isbn/9780441013593-M.jpg?default=false',
    );
    expect(getBookCoverUrl(sampleBooks[0], 'lg')).toBe(
      'https://covers.openlibrary.org/b/isbn/9780441013593-L.jpg?default=false',
    );
  });

  it('renders an accessible cover image and prefers a custom coverUrl when provided', () => {
    render(<BookCover book={{ ...sampleBooks[0], coverUrl: 'https://example.com/custom-dune.jpg' }} />);
    const img = screen.getByRole('img', { name: 'Cover of Dune' });
    expect(img).toHaveAttribute('src', 'https://example.com/custom-dune.jpg');
  });

  it('falls back to the styled lavender cover when the image fails to load', () => {
    const { container } = render(<BookCover book={sampleBooks[0]} />);
    const img = screen.getByRole('img', { name: 'Cover of Dune' });
    fireEvent.error(img);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('.book-cover')).toHaveAttribute('aria-hidden', 'true');
  });
});
