import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BookAssets } from '#build/book-assets';
import type { DrawingAnalysis } from '#build/drawing-analysis';
import type { BookPageDocument } from '#build/site-images';
import {
  bookDocument,
  bookPageDocument,
  numberedBookDocument,
  numberedPageDocument,
} from '#build/book-document';
import { coverSheet, ideasSheets, offerDrawingSheet } from '#build/book-sheets';
import { analyzeDrawing } from '#build/drawing-analysis';
import { writeGameFiles } from '#build/game-files';
import { printDocuments } from '#build/pdf-printer';
import { writeSolvedImage, writeThumbnails } from '#build/print-images';
import { adventSheet, certificateSheet } from '#build/shared-sheets';
import { PageFit, writeBookPageImages, writeSiteImages } from '#build/site-images';
import { creamBackground, grayscale, renderPage, whiteBackground } from '#build/svg-raster';
import { DeliveredProduct, saveDeliveredDigests } from '#source/delivered-files';
import { BookPage } from '#source/ebook';
import { NUMBERED_BOOK_FILE, gameDrawings } from '#source/game-drawings';

const MILLISECONDS_IN_SECOND = 1000;
const BOOK_FOLDER = join(import.meta.dirname, '..');
const REPOSITORY_FOLDER = join(BOOK_FOLDER, '..');
const ART_FOLDER = join(BOOK_FOLDER, 'art');
const OUTPUT_FOLDER = join(BOOK_FOLDER, 'out');
const GAME_FOLDER = join(OUTPUT_FOLDER, 'game');
const PAGES_FOLDER = join(OUTPUT_FOLDER, 'site', 'pages');
const SAMPLES_FOLDER = join(OUTPUT_FOLDER, 'site', 'samples');
const siteFolders = [GAME_FOLDER, PAGES_FOLDER, SAMPLES_FOLDER] as const;
const segmentationFrame = { height: 900, width: 720 } as const;

async function analyzeDrawings(assets: BookAssets): Promise<ReadonlyMap<string, DrawingAnalysis>> {
  const analyses = new Map<string, DrawingAnalysis>();
  for (const { id } of gameDrawings) {
    await writeThumbnails(ART_FOLDER, id, assets.thumbnailFolder);
    const line = grayscale(
      await renderPage(join(ART_FOLDER, `${id}.svg`), segmentationFrame, whiteBackground),
    );
    const color = await renderPage(
      join(ART_FOLDER, `${id}-color.svg`),
      segmentationFrame,
      creamBackground,
    );
    const analysis = analyzeDrawing(line, color);
    analyses.set(id, analysis);
    await writeGameFiles({
      analysis,
      artFolder: ART_FOLDER,
      drawingId: id,
      gameFolder: GAME_FOLDER,
    });
    await writeSolvedImage(analysis, line, join(assets.solvedFolder, `${id}.jpg`));
  }
  return analyses;
}

async function buildBook(): Promise<void> {
  const startedAt = performance.now();
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-book-'));
  const assets = {
    artFolder: ART_FOLDER,
    solvedFolder: join(workFolder, 'solved'),
    thumbnailFolder: join(workFolder, 'thumbnails'),
  };
  const folders = [GAME_FOLDER, PAGES_FOLDER, SAMPLES_FOLDER, assets.solvedFolder];
  for (const folder of siteFolders) {
    rmSync(folder, { force: true, recursive: true });
  }
  for (const folder of [folders, [assets.thumbnailFolder]].flat()) {
    mkdirSync(folder, { recursive: true });
  }
  try {
    const analyses = await analyzeDrawings(assets);
    logStep('game files', startedAt);
    await printBooks(assets, [...analyses.values()], workFolder);
    logStep('books', startedAt);
    await writeSiteImages(ART_FOLDER, PAGES_FOLDER, SAMPLES_FOLDER);
    await writeBookPageImages(
      bookPages(assets, [...analyses.values()]),
      SAMPLES_FOLDER,
      workFolder,
    );
    logStep('site images', startedAt);
    installSiteFiles();
    saveDeliveredDigests(REPOSITORY_FOLDER, DeliveredProduct.BOOK);
  } finally {
    rmSync(workFolder, { force: true, recursive: true });
  }
}

function bookPages(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
): ReadonlyArray<BookPageDocument> {
  return [
    { fit: PageFit.FRAMED, html: bookPageDocument(adventSheet(assets)), page: BookPage.ADVENT },
    {
      fit: PageFit.FRAMED,
      html: bookPageDocument(certificateSheet(assets)),
      page: BookPage.CERTIFICATE,
    },
    {
      fit: PageFit.FRAMED,
      html: bookPageDocument(ideasSheets(assets)),
      page: BookPage.COLOR_IDEAS,
    },
    { fit: PageFit.BLEED, html: bookPageDocument(coverSheet(assets)), page: BookPage.COVER },
    {
      fit: PageFit.FRAMED,
      html: bookPageDocument(offerDrawingSheet(assets)),
      page: BookPage.DRAWING,
    },
    { fit: PageFit.FRAMED, html: numberedPageDocument(assets, analyses), page: BookPage.NUMBERED },
  ];
}

function installSiteFiles(): void {
  const assetsFolder = join(REPOSITORY_FOLDER, 'src', 'assets');
  for (const [folder, name] of [
    [GAME_FOLDER, 'game'],
    [PAGES_FOLDER, 'pages'],
    [SAMPLES_FOLDER, 'samples'],
  ] as const) {
    const target = join(assetsFolder, name);
    rmSync(target, { force: true, recursive: true });
    cpSync(folder, target, { recursive: true });
  }
  cpSync(join(OUTPUT_FOLDER, 'pinte-por-numero.pdf'), join(REPOSITORY_FOLDER, NUMBERED_BOOK_FILE));
}

function logStep(step: string, startedAt: number): void {
  const seconds = ((performance.now() - startedAt) / MILLISECONDS_IN_SECOND).toFixed(1);
  process.stdout.write(`${step} done after ${seconds} s\n`);
}

async function printBooks(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
  workFolder: string,
): Promise<void> {
  await printDocuments(
    [
      {
        html: bookDocument(assets),
        name: 'natal-colorido',
        pdfPath: join(OUTPUT_FOLDER, 'natal-colorido.pdf'),
      },
      {
        html: numberedBookDocument(assets, analyses),
        name: 'pinte-por-numero',
        pdfPath: join(OUTPUT_FOLDER, 'pinte-por-numero.pdf'),
      },
    ],
    workFolder,
  );
}

await buildBook();
