import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BookAssets } from '#build/book-assets.ts';
import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import {
  coloringSheets,
  coverSheet,
  gameSheet,
  howToSheet,
  ideasSheets,
} from '#build/book-sheets.ts';
import { escapeHtml } from '#build/html-text.ts';
import {
  answersSheets,
  legendStyles,
  numberedCoverSheet,
  numberedHowToSheet,
  numberedPageSheets,
} from '#build/numbered-sheets.ts';
import {
  adventSheet,
  castSheet,
  castStyles,
  certificateSheet,
  closingSheet,
  indexSheets,
  ownerSheet,
} from '#build/shared-sheets.ts';
import { bookCopy } from '#source/copy.ts';

const fontFiles = [
  {
    family: 'Fraunces',
    specifier: '@fontsource-variable/fraunces/files/fraunces-latin-standard-normal.woff2',
  },
  { family: 'Geist', specifier: '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2' },
] as const;

export function bookDocument(assets: BookAssets): string {
  return documentHtml({
    body: [
      coverSheet(assets),
      ownerSheet(assets),
      howToSheet(),
      gameSheet(assets),
      castSheet(assets),
      indexSheets(assets),
      coloringSheets(assets),
      adventSheet(assets),
      certificateSheet(assets),
      ideasSheets(assets),
      closingSheet(assets),
    ].join(''),
    styles: [styleSheet('book.css'), castStyles()],
    title: bookCopy.text.bookName,
  });
}

export function numberedBookDocument(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
): string {
  return documentHtml({
    body: [
      numberedCoverSheet(assets),
      ownerSheet(assets),
      numberedHowToSheet(assets),
      castSheet(assets),
      indexSheets(assets),
      numberedPageSheets(assets, analyses),
      adventSheet(assets),
      certificateSheet(assets),
      answersSheets(assets),
      closingSheet(assets),
    ].join(''),
    styles: [
      styleSheet('book.css'),
      styleSheet('numbered-book.css'),
      castStyles(),
      legendStyles(analyses),
    ],
    title: bookCopy.text.numberedBookTitle,
  });
}

function documentHtml({ body, styles, title }: BookDocument): string {
  const style = [fontFaces(), styles].flat().join('\n');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${style}</style></head><body>${body}</body></html>`;
}

function fontFaces(): string {
  return fontFiles
    .map(({ family, specifier }) => {
      const data = readFileSync(fileURLToPath(import.meta.resolve(specifier))).toString('base64');
      return `@font-face { font-family: ${family}; font-weight: 100 900; src: url(data:font/woff2;base64,${data}) format("woff2"); }`;
    })
    .join('\n');
}

function styleSheet(fileName: string): string {
  return readFileSync(join(import.meta.dirname, fileName), 'utf8');
}

type BookDocument = { body: string; styles: ReadonlyArray<string>; title: string };
