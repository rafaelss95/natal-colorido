import { join } from 'node:path';
import { writeCharacterPortraits } from '#build/character-portraits';

const bookFolder = join(import.meta.dirname, '..');

await writeCharacterPortraits(
  join(bookFolder, 'art'),
  join(bookFolder, '..', 'src', 'assets', 'characters'),
);
