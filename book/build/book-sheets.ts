import type { BookAssets } from '#build/book-assets';
import type { DrawingLevel } from '#source/game-drawings';
import { artUrl, colorVariant, posterUrl, thumbnailUrl } from '#build/book-assets';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { levelNotesHtml } from '#build/level-notes';
import { levelName, levelStarsHtml } from '#build/level-stars';
import { logoHtml } from '#build/logo';
import { qrCodeSvg } from '#build/qr-code';
import { bookCoverStars, coverStarsSvg, pageGroups } from '#build/shared-sheets';
import { siteLineHtml } from '#build/site-invite';
import { ageRangesInYears } from '#source/age-ranges';
import {
  ageNote,
  bookCopy,
  bookGameHelp,
  bookHelp,
  bookHowToIntro,
  bookHowToPrintPaper,
  copy,
  coverLead,
} from '#source/copy';
import { coverPages, ebook, OFFER_DRAWING } from '#source/ebook';
import { MissingDrawingError } from '#source/errors/missing-drawing-error';
import { GAME_PATH, gameDrawings, NUMBERED_BOOK_PATH } from '#source/game-drawings';
import { paperWeightsInGrams } from '#source/paper-weights';
import { PrintedSource } from '#source/printed-link';
import { PRODUCTION_URL } from '#source/site-address';

const PICTURE_PAGE_DRAWING_COUNT = 12;
const coverStars = [{ column: 96, radius: 3, row: 46 }, ...bookCoverStars] as const;
const instructionCards = [
  {
    items: [
      bookCopy.text.bookHowToPrintSheet,
      bookCopy.text.bookHowToPrintFit,
      bookCopy.text.bookHowToPrintRepeat,
      bookHowToPrintPaper(paperWeightsInGrams.paint),
    ],
    title: bookCopy.text.bookHowToPrintTitle,
  },
  {
    items: [bookCopy.text.bookHowToScreenApp, bookCopy.text.bookHowToScreenFinger],
    title: bookCopy.text.bookHowToScreenTitle,
  },
] as const;
const bonusItems = [
  bookCopy.text.bookHowToBonusNumbers,
  bookCopy.text.bookHowToBonusAdvent,
  bookCopy.text.bookHowToBonusCertificate,
  bookCopy.text.bookHowToBonusIdeas,
] as const;
const gameSteps = [
  bookCopy.text.bookGameStepChoose,
  bookCopy.text.bookGameStepColor,
  bookCopy.text.bookGameStepPaint,
] as const;

export function coloringSheets(assets: BookAssets): string {
  return gameDrawings.map((drawing, index) => coloringSheet(assets, drawing, index + 1)).join('');
}

export function offerDrawingSheet(assets: BookAssets): string {
  const drawing = gameDrawings.find(({ id }) => id === OFFER_DRAWING);
  if (drawing == null) {
    throw new MissingDrawingError(OFFER_DRAWING);
  }
  return coloringSheet(assets, drawing, null);
}

export function coverSheet(assets: BookAssets): string {
  const coverKickerHtml = escapeHtml(copy.text.coverKicker);
  const bookCoverTitleFirstLineHtml = logoHtml(bookCopy.text.bookCoverTitleFirstLine);
  const bookCoverTitleSecondLineHtml = escapeHtml(bookCopy.text.bookCoverTitleSecondLine);
  const bookCoverLeadHtml = escapeHtml(coverLead(gameDrawings.length));
  const bookCoverBadgeHtml = escapeHtml(
    ageNote(ageRangesInYears.book.minimum, ageRangesInYears.book.maximum),
  );
  const bookCoverBonusHtml = escapeHtml(bookCopy.text.bookCoverBonus);
  return `<section class="sheet cover">${coverStarsSvg(coverStars)}<div class="cover-top"><p class="cover-kicker">${coverKickerHtml}</p><h1 class="cover-title cover-title-single">${bookCoverTitleFirstLineHtml} ${bookCoverTitleSecondLineHtml}</h1><p class="cover-lead cover-lead-single">${bookCoverLeadHtml}</p></div><div class="cover-cards"><img alt="" class="cover-card cover-card-left" src="${artUrl(assets, coverPages.left)}"><img alt="" class="cover-card cover-card-center" src="${artUrl(assets, coverPages.center)}"><img alt="" class="cover-card cover-card-right" src="${artUrl(assets, coverPages.right)}"></div><div class="cover-bottom"><p class="cover-badge">${bookCoverBadgeHtml}</p><p class="cover-bonus">${bookCoverBonusHtml}</p></div></section>`;
}

export function gameSheet(assets: BookAssets): string {
  const steps = gameSteps.map((step) => `<li class="game-step">${escapeHtml(step)}</li>`).join('');
  const cards = [
    {
      text: bookCopy.text.bookGameTabletText,
      title: bookCopy.text.bookGameTabletTitle,
      url: `${PRODUCTION_URL}${GAME_PATH}`,
    },
    {
      text: bookCopy.text.bookGamePaperText,
      title: bookCopy.text.bookGamePaperTitle,
      url: `${PRODUCTION_URL}${NUMBERED_BOOK_PATH}`,
    },
  ].map(
    ({ text, title, url }) =>
      `<a class="game-card" href="${escapeHtml(url)}">${qrCodeSvg(url)}<div><h3 class="game-card-title">${escapeHtml(title)}</h3><p class="game-card-text">${escapeHtml(text)}</p></div></a>`,
  );
  const bookGameTitleHtml = escapeHtml(bookCopy.text.bookGameTitle);
  const bookGameIntroHtml = escapeHtml(bookCopy.text.bookGameIntro);
  const bookGameNoteHtml = escapeHtml(bookCopy.text.bookGameNote);
  const bookGameHelpHtml = copyHtml(bookGameHelp, strongHtml(ebook.supportEmail));
  return `<section class="sheet text-sheet"><h2 class="page-heading">${bookGameTitleHtml}</h2><div class="game-top"><img alt="" class="game-poster" src="${posterUrl(assets)}"><div class="game-steps"><p class="intro">${bookGameIntroHtml}</p><ol class="game-step-list">${steps}</ol><p class="game-note">${bookGameNoteHtml}</p></div></div><div class="game-grid">${cards.join('')}</div><p class="help">${bookGameHelpHtml}</p></section>`;
}

export function howToSheet(): string {
  const cards = instructionCards.map(({ items, title }) =>
    howToCardHtml(title, bulletListHtml(items)),
  );
  const bookHowToTitleHtml = escapeHtml(bookCopy.text.bookHowToTitle);
  const bookHowToIntroHtml = escapeHtml(bookHowToIntro(gameDrawings.length));
  const bookHowToLevelTitleHtml = howToCardHtml(
    bookCopy.text.bookHowToLevelTitle,
    levelNotesHtml(),
  );
  const bookHowToBonusTitleHtml = howToCardHtml(
    bookCopy.text.bookHowToBonusTitle,
    bulletListHtml(bonusItems),
  );
  const bookHelpHtml = copyHtml(bookHelp, strongHtml(ebook.supportEmail));
  return `<section class="sheet text-sheet"><h2 class="page-heading">${bookHowToTitleHtml}</h2><p class="intro">${bookHowToIntroHtml}</p><div class="how-grid">${cards.join('')}${bookHowToLevelTitleHtml}${bookHowToBonusTitleHtml}</div><p class="help">${bookHelpHtml}</p></section>`;
}

export function ideasSheets(assets: BookAssets): string {
  return pictureSheets(bookCopy.text.bookIdeasTitle, bookCopy.text.bookIdeasIntro, (drawingId) =>
    thumbnailUrl(assets, colorVariant(drawingId)),
  );
}

export function drawingFootHtml(footer: PageFooter): string {
  return `${pageFooterHtml(footer)}${footer.number == null ? '' : siteLineHtml(PrintedSource.BOOK)}`;
}

export function pageFooterHtml({ level, number, title }: PageFooter): string {
  return `<div class="page-footer"><p class="page-meta">${levelStarsHtml(level, 'level-stars')} ${escapeHtml(levelName(level))}</p><p class="page-title">${escapeHtml(title)}</p>${number == null ? '' : `<span class="page-number">${String(number)}</span>`}</div>`;
}

export function pictureSheets(
  title: string,
  intro: string,
  imageUrl: (drawingId: string) => string,
): string {
  const cells = gameDrawings.map(
    (drawing, index) =>
      `<div class="idea"><img alt="" class="idea-image" src="${imageUrl(drawing.id)}"><p class="idea-title"><span class="drawing-number">${String(index + 1)}</span>${escapeHtml(drawing.title)}</p></div>`,
  );
  const heading = `<h2 class="page-heading">${escapeHtml(title)}</h2><p class="intro-small">${escapeHtml(intro)}</p>`;
  const sheets = pageGroups(cells, PICTURE_PAGE_DRAWING_COUNT).map(
    (pageCells) =>
      `<section class="sheet text-sheet">${heading}<div class="idea-grid">${pageCells.join('')}</div></section>`,
  );
  return sheets.join('');
}

export function bulletListHtml(items: ReadonlyArray<string>): string {
  return `<ul class="bullets">${items.map((item) => `<li class="bullet">${escapeHtml(item)}</li>`).join('')}</ul>`;
}

export function howToCardHtml(title: string, content: string): string {
  return `<div class="how-card" data-part="how-card"><h3 class="how-card-title">${escapeHtml(title)}</h3>${content}</div>`;
}

function coloringSheet(
  assets: BookAssets,
  { id, level, title }: SheetDrawing,
  number: number | null,
): string {
  return `<section class="sheet page coloring-page"><div class="art-frame"><img alt="" class="art-frame-image" src="${artUrl(assets, id)}"></div>${drawingFootHtml({ level, number, title })}</section>`;
}

type PageFooter = { level: DrawingLevel; number: number | null; title: string };

export type SheetDrawing = { id: string; level: DrawingLevel; title: string };
