import type { Genre } from '../types/book';

/** Spine colours used on book cards and the home-page shelf. All are decorative only. */
export const GENRE_COLOURS: Record<Genre, string> = {
  Fiction: '#a23b4a',
  'Science Fiction': '#2b5a87',
  Fantasy: '#5b4a8b',
  Mystery: '#3d3d4f',
  Biography: '#b0701f',
  History: '#7a5230',
  Technology: '#1f7a6d',
};
