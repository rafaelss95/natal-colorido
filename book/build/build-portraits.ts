import { join } from 'node:path';
import { writeCharacterPortraits } from '#build/character-portraits';

const BOOK_FOLDER = join(import.meta.dirname, '..');

await writeCharacterPortraits(
  join(BOOK_FOLDER, 'art'),
  join(BOOK_FOLDER, '..', 'src', 'assets', 'characters'),
);
