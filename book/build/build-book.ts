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
import { BookPage } from '#source/ebook';
import { NUMBERED_BOOK_PATH, gameDrawings } from '#source/game-drawings';
import { GeneratedOutput, saveRepositoryDigest } from '#source/generated-files';

const MILLISECONDS_IN_SECOND = 1000;
const bookFolder = join(import.meta.dirname, '..');
const repositoryFolder = join(bookFolder, '..');
const artFolder = join(bookFolder, 'art');
const outputFolder = join(bookFolder, 'out');
const gameFolder = join(outputFolder, 'game');
const pagesFolder = join(outputFolder, 'site', 'pages');
const samplesFolder = join(outputFolder, 'site', 'samples');
const siteFolders = [gameFolder, pagesFolder, samplesFolder] as const;
const segmentationFrame = { height: 900, width: 720 } as const;

async function analyzeDrawings(assets: BookAssets): Promise<ReadonlyMap<string, DrawingAnalysis>> {
  const analyses = new Map<string, DrawingAnalysis>();
  for (const { id } of gameDrawings) {
    await writeThumbnails(artFolder, id, assets.thumbnailFolder);
    const line = grayscale(
      await renderPage(join(artFolder, `${id}.svg`), segmentationFrame, whiteBackground),
    );
    const color = await renderPage(
      join(artFolder, `${id}-color.svg`),
      segmentationFrame,
      creamBackground,
    );
    const analysis = analyzeDrawing(line, color);
    analyses.set(id, analysis);
    await writeGameFiles({
      analysis,
      artFolder,
      drawingId: id,
      gameFolder,
      thumbnailPath: join(assets.thumbnailFolder, `${id}.jpg`),
    });
    await writeSolvedImage(analysis, line, join(assets.solvedFolder, `${id}.jpg`));
  }
  return analyses;
}

async function buildBook(): Promise<void> {
  const startedAt = performance.now();
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-book-'));
  const assets = {
    artFolder,
    solvedFolder: join(workFolder, 'solved'),
    thumbnailFolder: join(workFolder, 'thumbnails'),
  };
  const folders = [gameFolder, pagesFolder, samplesFolder, assets.solvedFolder];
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
    await writeSiteImages(artFolder, pagesFolder, samplesFolder);
    await writeBookPageImages(bookPages(assets, [...analyses.values()]), samplesFolder, workFolder);
    logStep('site images', startedAt);
    installSiteFiles();
    saveRepositoryDigest(repositoryFolder, GeneratedOutput.BOOK);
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
  const assetsFolder = join(repositoryFolder, 'src', 'assets');
  for (const [folder, name] of [
    [gameFolder, 'game'],
    [pagesFolder, 'pages'],
    [samplesFolder, 'samples'],
  ] as const) {
    const target = join(assetsFolder, name);
    rmSync(target, { force: true, recursive: true });
    cpSync(folder, target, { recursive: true });
  }
  cpSync(
    join(outputFolder, 'pinte-por-numero.pdf'),
    join(repositoryFolder, 'public', NUMBERED_BOOK_PATH),
  );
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
        pdfPath: join(outputFolder, 'natal-colorido.pdf'),
      },
      {
        html: numberedBookDocument(assets, analyses),
        name: 'pinte-por-numero',
        pdfPath: join(outputFolder, 'pinte-por-numero.pdf'),
      },
    ],
    workFolder,
  );
}

await buildBook();
