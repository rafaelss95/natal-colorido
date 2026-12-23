import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { freeSampleDocument } from '#build/free-sample-sheet';
import { printDocuments } from '#build/pdf-printer';
import { freeSample } from '#source/free-sample';

const BOOK_FOLDER = join(import.meta.dirname, '..');

async function buildFreeSample(): Promise<void> {
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-free-sample-'));
  try {
    await printDocuments(
      [
        {
          html: freeSampleDocument(join(BOOK_FOLDER, 'art')),
          name: 'free-sample',
          pdfPath: join(BOOK_FOLDER, '..', 'public', freeSample.path),
        },
      ],
      workFolder,
    );
  } finally {
    rmSync(workFolder, { force: true, recursive: true });
  }
}

await buildFreeSample();
