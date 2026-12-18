import type { BookAssets } from '#build/book-assets';
import type { DrawingAnalysis } from '#build/drawing-analysis';
import { coloringSheets, coverSheet, gameSheet, howToSheet, ideasSheets } from '#build/book-sheets';
import { htmlDocument, styleSheet } from '#build/html-document';
import {
  answersSheets,
  legendStyles,
  numberedCoverSheet,
  numberedHowToSheet,
  numberedPageSheets,
  numberedSampleSheet,
} from '#build/numbered-sheets';
import {
  adventSheet,
  castSheet,
  castStyles,
  certificateSheet,
  closingSheet,
  indexSheets,
  ownerSheet,
} from '#build/shared-sheets';
import { bookCopy } from '#source/copy';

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
    styles: [styleSheet('book.css'), styleSheet('site-invite.css'), castStyles()],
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
      styleSheet('site-invite.css'),
      castStyles(),
      legendStyles(analyses),
    ],
    title: bookCopy.text.numberedBookTitle,
  });
}

export function bookPageDocument(sheet: string): string {
  return htmlDocument({
    body: sheet,
    styles: [styleSheet('book.css'), styleSheet('site-invite.css'), castStyles()],
    title: bookCopy.text.bookName,
  });
}

export function numberedPageDocument(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
): string {
  return htmlDocument({
    body: numberedSampleSheet(assets, analyses),
    styles: [
      styleSheet('book.css'),
      styleSheet('numbered-book.css'),
      styleSheet('site-invite.css'),
      castStyles(),
      legendStyles(analyses),
    ],
    title: bookCopy.text.numberedBookTitle,
  });
}
