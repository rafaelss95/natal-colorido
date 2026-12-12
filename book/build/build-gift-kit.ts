import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { giftCardImage } from '#build/gift-card.ts';
import { writeColorPoses } from '#build/gift-kit-assets.ts';
import { giftCardDocument, giftKitColorPoses, giftKitDocument } from '#build/gift-kit-document.ts';
import { captureImages, printDocuments } from '#build/pdf-printer.ts';

const bookFolder = join(import.meta.dirname, '..');
const outputFolder = join(bookFolder, 'out');

async function buildGiftKit(): Promise<void> {
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-gift-kit-'));
  const assets = {
    artFolder: join(bookFolder, 'art'),
    colorPoseFolder: join(workFolder, 'poses'),
    linePoseFolder: join(bookFolder, 'originals', 'sheet'),
  };
  mkdirSync(outputFolder, { recursive: true });
  try {
    await writeColorPoses(assets, giftKitColorPoses);
    await printDocuments(
      [
        {
          html: giftKitDocument(assets),
          name: 'kit-de-presente',
          pdfPath: join(outputFolder, 'kit-de-presente.pdf'),
        },
      ],
      workFolder,
    );
    await captureImages(
      [
        {
          ...giftCardImage,
          html: giftCardDocument(assets),
          name: 'kit-de-presente-cartao',
          pngPath: join(outputFolder, 'kit-de-presente-cartao.png'),
        },
      ],
      workFolder,
    );
  } finally {
    rmSync(workFolder, { force: true, recursive: true });
  }
}

await buildGiftKit();
