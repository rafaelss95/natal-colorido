import type { BookAssets } from '#build/book-assets';
import { artUrl, colorVariant, posterUrl, thumbnailUrl } from '#build/book-assets';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { levelName, levelStarsHtml } from '#build/level-stars';
import { logoHtml } from '#build/logo';
import { qrCodeSvg } from '#build/qr-code';
import { coverStarsSvg } from '#build/shared-sheets';
import { siteLineHtml } from '#build/site-invite';
import { ageRangesInYears } from '#source/age-ranges';
import {
  ageNote,
  bookCopy,
  bookGameHelp,
  bookHelp,
  bookHowToIntro,
  bookHowToLevelDetailed,
  bookHowToLevelSimple,
  bookHowToPrintPaper,
  copy,
  coverLead,
} from '#source/copy';
import { coverPages, ebook, OFFER_DRAWING } from '#source/ebook';
import { MissingDrawingError } from '#source/errors/missing-drawing-error';
import { DrawingLevel, GAME_PATH, gameDrawings, NUMBERED_BOOK_PATH } from '#source/game-drawings';
import { paperWeightsInGrams } from '#source/paper-weights';
import { PrintedSource } from '#source/printed-link';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const IDEAS_PAGE_DRAWING_COUNT = 12;
const coverStars = [
  { column: 96, radius: 3, row: 46 },
  { column: 180, radius: 2.4, row: 22 },
  { column: 160, radius: 3.2, row: 90 },
  { column: 30, radius: 2.2, row: 120 },
  { column: 190, radius: 2.6, row: 150 },
  { column: 14, radius: 3, row: 200 },
  { column: 100, radius: 2, row: 12 },
  { column: 120, radius: 1.8, row: 140 },
] as const;
const howToCards = [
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
const levelItems = [
  {
    level: DrawingLevel.SIMPLE,
    text: bookHowToLevelSimple(
      ageRangesInYears.book.minimum,
      ageRangesInYears.simpleDrawings.maximum,
    ),
  },
  {
    level: DrawingLevel.DETAILED,
    text: bookHowToLevelDetailed(
      ageRangesInYears.detailedDrawings.minimum,
      ageRangesInYears.book.maximum,
    ),
  },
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
  const siteUrl = productionUrl(siteAddress);
  const steps = gameSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('');
  const cards = [
    {
      text: bookCopy.text.bookGameTabletText,
      title: bookCopy.text.bookGameTabletTitle,
      url: `${siteUrl}${GAME_PATH}`,
    },
    {
      text: bookCopy.text.bookGamePaperText,
      title: bookCopy.text.bookGamePaperTitle,
      url: `${siteUrl}${NUMBERED_BOOK_PATH}`,
    },
  ].map(
    ({ text, title, url }) =>
      `<a class="game-card" href="${escapeHtml(url)}"><div class="game-qr">${qrCodeSvg(url)}</div><div class="game-text"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div></a>`,
  );
  const bookGameTitleHtml = escapeHtml(bookCopy.text.bookGameTitle);
  const bookGameIntroHtml = escapeHtml(bookCopy.text.bookGameIntro);
  const bookGameNoteHtml = escapeHtml(bookCopy.text.bookGameNote);
  const bookGameHelpHtml = copyHtml(bookGameHelp, strongHtml(ebook.supportEmail));
  return `<section class="sheet text-sheet game-sheet"><h2 class="page-heading">${bookGameTitleHtml}</h2><div class="game-top"><img alt="" class="game-poster" src="${posterUrl(assets)}"><div class="game-steps"><p class="intro">${bookGameIntroHtml}</p><ol>${steps}</ol><p class="game-note">${bookGameNoteHtml}</p></div></div><div class="game-grid">${cards.join('')}</div><p class="help">${bookGameHelpHtml}</p></section>`;
}

export function howToSheet(): string {
  const cards = howToCards.map(({ items, title }) => howToCardHtml(title, bulletListHtml(items)));
  const levels = levelItems
    .map(({ level, text }) => `<li>${levelStarsHtml(level, 'level')}${escapeHtml(text)}</li>`)
    .join('');
  const bookHowToTitleHtml = escapeHtml(bookCopy.text.bookHowToTitle);
  const bookHowToIntroHtml = escapeHtml(bookHowToIntro(gameDrawings.length));
  const bookHowToLevelTitleHtml = howToCardHtml(
    bookCopy.text.bookHowToLevelTitle,
    `<ul class="levels">${levels}</ul>`,
  );
  const bookHowToBonusTitleHtml = howToCardHtml(
    bookCopy.text.bookHowToBonusTitle,
    bulletListHtml(bonusItems),
  );
  const bookHelpHtml = copyHtml(bookHelp, strongHtml(ebook.supportEmail));
  return `<section class="sheet text-sheet"><h2 class="page-heading">${bookHowToTitleHtml}</h2><p class="intro">${bookHowToIntroHtml}</p><div class="how-grid">${cards.join('')}${bookHowToLevelTitleHtml}${bookHowToBonusTitleHtml}</div><p class="help">${bookHelpHtml}</p></section>`;
}

export function ideasSheets(assets: BookAssets): string {
  return pagedGrid(IDEAS_PAGE_DRAWING_COUNT, (start) => {
    const cells = gameDrawings
      .slice(start, start + IDEAS_PAGE_DRAWING_COUNT)
      .map(
        ({ id, title }, offset) =>
          `<div class="idea"><img alt="" src="${thumbnailUrl(assets, colorVariant(id))}"><p><span class="drawing-number">${String(start + offset + 1)}</span>${escapeHtml(title)}</p></div>`,
      );
    const bookIdeasTitleHtml = escapeHtml(bookCopy.text.bookIdeasTitle);
    const bookIdeasIntroHtml = escapeHtml(bookCopy.text.bookIdeasIntro);
    return `<section class="sheet text-sheet"><h2 class="page-heading">${bookIdeasTitleHtml}</h2><p class="intro-small">${bookIdeasIntroHtml}</p><div class="idea-grid">${cells.join('')}</div></section>`;
  });
}

export function pagedGrid(pageSize: number, sheet: (start: number) => string): string {
  const sheets: string[] = [];
  for (let start = 0; start < gameDrawings.length; start += pageSize) {
    sheets.push(sheet(start));
  }
  return sheets.join('');
}

export function pageFooterHtml({ level, number, title }: PageFooter): string {
  return `<div class="page-footer"><p class="page-meta">${levelStarsHtml(level, 'level-stars')} ${escapeHtml(levelName(level))}</p><p class="page-title">${escapeHtml(title)}</p>${number == null ? '' : `<span class="page-number">${String(number)}</span>`}</div>`;
}

export function bulletListHtml(items: ReadonlyArray<string>): string {
  return `<ul class="bullets">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

export function howToCardHtml(title: string, content: string): string {
  return `<div class="how-card"><h3>${escapeHtml(title)}</h3>${content}</div>`;
}

function coloringSheet(
  assets: BookAssets,
  { id, level, title }: ColoringDrawing,
  number: number | null,
): string {
  return `<section class="sheet page coloring-page"><div class="art-frame"><img alt="" src="${artUrl(assets, id)}"></div>${pageFooterHtml({ level, number, title })}${number == null ? '' : siteLineHtml(PrintedSource.BOOK)}</section>`;
}

type ColoringDrawing = { id: string; level: DrawingLevel; title: string };

type PageFooter = { level: DrawingLevel; number: number | null; title: string };
