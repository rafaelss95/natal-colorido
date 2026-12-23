import { join } from 'node:path';

const BOOK_FOLDER = join(import.meta.dirname, '..');
export const bookPaths = {
  art: join(BOOK_FOLDER, 'art'),
  book: BOOK_FOLDER,
  originals: join(BOOK_FOLDER, 'originals'),
  sprites: join(BOOK_FOLDER, 'out', 'sprites'),
} as const;
