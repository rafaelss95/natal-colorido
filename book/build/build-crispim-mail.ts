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

const bookFolder = join(import.meta.dirname, '..');
const outputFolder = join(bookFolder, 'out');

async function buildCrispimMail(): Promise<void> {
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-crispim-mail-'));
  const assets = {
    artFolder: join(bookFolder, 'art'),
    colorPoseFolder: join(workFolder, 'poses'),
    linePoseFolder: join(bookFolder, 'originals', 'sheet'),
  };
  mkdirSync(outputFolder, { recursive: true });
  try {
    await writeColorPoses(assets, crispimMailColorPoses);
    await printDocuments(
      [
        {
          html: crispimMailDocument(assets),
          name: 'correio-do-crispim',
          pdfPath: join(outputFolder, 'correio-do-crispim.pdf'),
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
          pngPath: join(outputFolder, 'correio-do-crispim-cartao.png'),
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
