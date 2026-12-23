import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeColorPoses } from '#build/crispim-mail-assets';
import {
  crispimMailColorPoses,
  crispimMailDocument,
  giftCardDocument,
} from '#build/crispim-mail-document';
import { giftCardImage } from '#build/gift-card';
import { captureImages, printDocuments } from '#build/pdf-printer';
import { DeliveredProduct, saveDeliveredDigests } from '#source/delivered-files';

const BOOK_FOLDER = join(import.meta.dirname, '..');
const OUTPUT_FOLDER = join(BOOK_FOLDER, 'out');

async function buildCrispimMail(): Promise<void> {
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-crispim-mail-'));
  const assets = {
    artFolder: join(BOOK_FOLDER, 'art'),
    colorPoseFolder: join(workFolder, 'poses'),
    linePoseFolder: join(BOOK_FOLDER, 'originals', 'sheet'),
  };
  mkdirSync(OUTPUT_FOLDER, { recursive: true });
  try {
    await writeColorPoses(assets, crispimMailColorPoses);
    await printDocuments(
      [
        {
          html: crispimMailDocument(assets),
          name: 'correio-do-crispim',
          pdfPath: join(OUTPUT_FOLDER, 'correio-do-crispim.pdf'),
        },
      ],
      workFolder,
    );
    await captureImages(
      [
        {
          ...giftCardImage,
          html: giftCardDocument(assets),
          name: 'correio-do-crispim-cartao',
          pngPath: join(OUTPUT_FOLDER, 'correio-do-crispim-cartao.png'),
        },
      ],
      workFolder,
    );
    saveDeliveredDigests(join(import.meta.dirname, '..', '..'), DeliveredProduct.GIFT);
  } finally {
    rmSync(workFolder, { force: true, recursive: true });
  }
}

await buildCrispimMail();
