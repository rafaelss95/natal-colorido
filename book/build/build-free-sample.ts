import { join } from 'node:path';
import { freeSampleDocument } from '#build/free-sample-sheet';
import { printDocuments } from '#build/pdf-printer';
import { freeSample } from '#source/free-sample';

const BOOK_FOLDER = join(import.meta.dirname, '..');

await printDocuments([
  {
    html: freeSampleDocument(join(BOOK_FOLDER, 'art')),
    pdfPath: join(BOOK_FOLDER, '..', 'public', freeSample.path),
  },
]);
