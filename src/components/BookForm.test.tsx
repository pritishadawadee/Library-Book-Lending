import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '../test/renderWithRouter';
import BookForm from './BookForm';

function setup() {
  const onSubmit = vi.fn();
  renderWithRouter(
    <BookForm submitLabel="Add book" savingLabel="Adding…" isSubmitting={false} submitError={null} onSubmit={onSubmit} />,
  );
  return { onSubmit, user: userEvent.setup() };
}

describe('BookForm', () => {
  it('disables the submit button while the form is invalid', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Add book' })).toBeDisabled();
  });

  it('shows a field-level error after leaving an invalid field', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/isbn/i), '123');
    await user.tab();
    expect(await screen.findByText('Enter a 10 or 13 digit ISBN. Hyphens are allowed.')).toBeInTheDocument();
    expect(screen.getByLabelText(/isbn/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits typed values once every field is valid', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/title/i), 'Dune');
    await user.type(screen.getByLabelText(/author/i), 'Frank Herbert');
    await user.type(screen.getByLabelText(/isbn/i), '978-0-441-01359-3');
    await user.type(screen.getByLabelText(/year published/i), '1965');
    await user.selectOptions(screen.getByLabelText(/genre/i), 'Science Fiction');
    await user.type(screen.getByLabelText(/description/i), 'A desert planet and spice.');

    await user.click(screen.getByRole('button', { name: 'Add book' }));
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Dune',
      author: 'Frank Herbert',
      isbn: '9780441013593',
      genre: 'Science Fiction',
      publishedYear: 1965,
      description: 'A desert planet and spice.',
    });
  });

  it('includes coverUrl when the user provides a custom cover image URL', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/title/i), 'Dune');
    await user.type(screen.getByLabelText(/author/i), 'Frank Herbert');
    await user.type(screen.getByLabelText(/isbn/i), '9780441013593');
    await user.type(screen.getByLabelText(/year published/i), '1965');
    await user.selectOptions(screen.getByLabelText(/genre/i), 'Science Fiction');
    await user.type(screen.getByLabelText(/description/i), 'A desert planet and spice.');
    await user.type(screen.getByLabelText(/cover image url/i), 'https://example.com/dune.jpg');

    await user.click(screen.getByRole('button', { name: 'Add book' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ coverUrl: 'https://example.com/dune.jpg' }),
    );
  });
});
