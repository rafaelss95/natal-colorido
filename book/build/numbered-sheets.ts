import type { BookAssets } from '#build/book-assets';
import type { SheetDrawing } from '#build/book-sheets';
import type { DrawingAnalysis } from '#build/drawing-analysis';
import { artUrl, colorVariant, solvedUrl, thumbnailUrl } from '#build/book-assets';
import { drawingFootHtml, pictureSheets } from '#build/book-sheets';
import { escapeHtml } from '#build/html-text';
import { logoHtml } from '#build/logo';
import { bookCoverStars, coverStarsSvg, DRAWING_VIEW_BOX } from '#build/shared-sheets';
import { ageRangesInYears } from '#source/age-ranges';
import { colorNameText } from '#source/color-name';
import { bookCopy, minimumAgeNote, numberedBookLead, numberedBookStepOrder } from '#source/copy';
import { shownColorNumbers } from '#source/drawing-data';
import { MissingAnalysisError } from '#source/errors/missing-analysis-error';
import { gameDrawings } from '#source/game-drawings';

const FIRST_COLOR_NUMBER = 1;
const LABEL_FONT_SCALE_RATIO = 0.78;
const coverStars = [{ column: 140, radius: 3, row: 44 }, ...bookCoverStars] as const;
const steps = [
  bookCopy.text.numberedBookStepNumbers,
  bookCopy.text.numberedBookStepLegend,
  numberedBookStepOrder(FIRST_COLOR_NUMBER),
  bookCopy.text.numberedBookStepFree,
] as const;
const HEX_PREFIX_PATTERN = /^#/u;

export function answersSheets(assets: BookAssets): string {
  return pictureSheets(
    bookCopy.text.bookAnswersTitle,
    bookCopy.text.bookAnswersIntro,
    (drawingId) => solvedUrl(assets, drawingId),
  );
}

export function legendStyles(analyses: ReadonlyArray<DrawingAnalysis>): string {
  const colors = new Set<string>();
  for (const { palette } of analyses) {
    for (const { color } of palette) {
      colors.add(color);
    }
  }
  return Array.from(
    colors,
    (color) =>
      `.legend-dot[data-color="${color.replace(HEX_PREFIX_PATTERN, '')}"] { background: ${color}; }`,
  ).join('\n');
}

export function numberedCoverSheet(assets: BookAssets): string {
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const numberedBookTitleFirstLineHtml = escapeHtml(bookCopy.text.numberedBookTitleFirstLine);
  const numberedBookTitleSecondLineHtml = escapeHtml(bookCopy.text.numberedBookTitleSecondLine);
  const numberedBookLeadHtml = escapeHtml(numberedBookLead(gameDrawings.length));
  const numberedBookBadgeHtml = escapeHtml(minimumAgeNote(ageRangesInYears.paintByNumber.minimum));
  return `<section class="sheet cover">${coverStarsSvg(coverStars)}<div class="cover-top"><p class="cover-logo">${bookNameHtml}</p><h1 class="cover-title">${numberedBookTitleFirstLineHtml}<br>${numberedBookTitleSecondLineHtml}</h1><p class="cover-lead">${numberedBookLeadHtml}</p></div><div class="cover-cards"><img alt="" class="cover-card cover-card-left" src="${thumbnailUrl(assets, colorVariant('rubi'))}"><img alt="" class="cover-card cover-card-center" src="${artUrl(assets, colorVariant('fireplace'))}"><img alt="" class="cover-card cover-card-right" src="${thumbnailUrl(assets, colorVariant('train'))}"></div><div class="cover-bottom"><p class="cover-badge">${numberedBookBadgeHtml}</p></div></section>`;
}

export function numberedHowToSheet(assets: BookAssets): string {
  const items = steps.map((step) => `<li class="step">${escapeHtml(step)}</li>`).join('');
  const numberedBookHowToTitleHtml = escapeHtml(bookCopy.text.numberedBookHowToTitle);
  const numberedBookExampleHtml = escapeHtml(bookCopy.text.numberedBookExample);
  const numberedBookHelpHtml = escapeHtml(bookCopy.text.numberedBookHelp);
  return `<section class="sheet text-sheet"><h2 class="page-heading">${numberedBookHowToTitleHtml}</h2><ol class="steps">${items}</ol><div class="example"><img alt="" class="example-image" src="${thumbnailUrl(assets, colorVariant('crispim'))}"><p class="intro">${numberedBookExampleHtml}</p></div><p class="help">${numberedBookHelpHtml}</p></section>`;
}

export function numberedPageSheets(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
): string {
  return gameDrawings
    .map((drawing, index) => numberedSheet(assets, drawing, analyses[index], index + 1))
    .join('');
}

export function numberedSampleSheet(
  assets: BookAssets,
  analyses: ReadonlyArray<DrawingAnalysis>,
): string {
  const [drawing] = gameDrawings;
  const [analysis] = analyses;
  return numberedSheet(assets, drawing, analysis, null);
}

function numberedSheet(
  assets: BookAssets,
  { id, level, title }: SheetDrawing,
  analysis: DrawingAnalysis | undefined,
  number: number | null,
): string {
  if (analysis == null) {
    throw new MissingAnalysisError(id);
  }
  return `<section class="sheet page numbered-page"><div class="legend">${legendHtml(analysis)}</div><div class="art-frame"><img alt="" class="art-frame-image" src="${artUrl(assets, id)}"><svg class="fill-parent" viewBox="${DRAWING_VIEW_BOX}" xmlns="http://www.w3.org/2000/svg">${labelsSvg(analysis)}</svg></div>${drawingFootHtml({ level, number, title })}</section>`;
}

function labelsSvg({ palette, regions }: DrawingAnalysis): string {
  const shownNumbers = shownColorNumbers(palette, regions);
  const labels: string[] = [];
  for (const { label, number } of regions) {
    const shownNumber = shownNumbers.get(number);
    if (label == null || shownNumber == null) {
      continue;
    }
    const fontSize = (label.size * LABEL_FONT_SCALE_RATIO).toFixed(1);
    labels.push(
      `<text class="overlay-number" font-size="${fontSize}" x="${String(label.column)}" y="${String(label.row)}">${String(shownNumber)}</text>`,
    );
  }
  return labels.join('');
}

function legendHtml({ palette, regions }: DrawingAnalysis): string {
  const shownNumbers = shownColorNumbers(palette, regions);
  const items: string[] = [];
  for (const { color, name, number } of palette) {
    const shownNumber = shownNumbers.get(number);
    if (shownNumber == null) {
      continue;
    }
    items.push(
      `<div class="legend-item"><div class="legend-dot" data-color="${color.replace(HEX_PREFIX_PATTERN, '')}"><span class="legend-number">${String(shownNumber)}</span></div><p class="legend-name">${escapeHtml(colorNameText(name))}</p></div>`,
    );
  }
  return items.join('');
}
