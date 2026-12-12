import type { BookAssets } from '#build/book-assets.ts';
import type { DrawingAnalysis } from '#build/drawing-analysis.ts';
import {
  coloringSheets,
  coverSheet,
  gameSheet,
  howToSheet,
  ideasSheets,
} from '#build/book-sheets.ts';
import { htmlDocument, styleSheet } from '#build/html-document.ts';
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

export function bookDocument(assets: BookAssets): string {
  return htmlDocument({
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
  return htmlDocument({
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
