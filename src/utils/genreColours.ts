import type { Genre } from '../types/book';

/** Botanical and lavender-harmonised spine/cover colours used on book covers and subject badges. */
export const GENRE_COLOURS: Record<Genre, string> = {
  Fiction: '#8f3c6a',
  'Science Fiction': '#4d489c',
  Fantasy: '#6940a5',
  Mystery: '#433560',
  Biography: '#9b5978',
  History: '#6b4f73',
  Technology: '#376f63',
};

/** Soft floral tint backgrounds paired with each genre badge. */
export const GENRE_TINTS: Record<Genre, string> = {
  Fiction: '#f7e8f0',
  'Science Fiction': '#eaeaf9',
  Fantasy: '#efe9fb',
  Mystery: '#ebe7f4',
  Biography: '#f6ebf0',
  History: '#efeaf2',
  Technology: '#e6f3ef',
};
