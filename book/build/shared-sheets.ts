import type { BookAssets } from '#build/book-assets';
import { artUrl, colorVariant, thumbnailUrl } from '#build/book-assets';
import { castMembers, portraitPlacement } from '#build/cast';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { levelStarsHtml } from '#build/level-stars';
import { logoHtml } from '#build/logo';
import { siteInviteHtml } from '#build/site-invite';
import { bookClosingHelp, bookCopy } from '#source/copy';
import { ebook } from '#source/ebook';
import { gameDrawings } from '#source/game-drawings';
import { PrintedSource } from '#source/printed-link';
import { starPath } from '#source/star-path';

const ADVENT_CELL_HEIGHT_IN_PIXELS = 118;
const ADVENT_COLUMN_COUNT = 4;
const ADVENT_DAY_COUNT = 24;
const ADVENT_GAP_IN_PIXELS = 12;
const ADVENT_GRID_LEFT_IN_PIXELS = 64;
const ADVENT_GRID_SIDE_COUNT = 2;
const ADVENT_GRID_TOP_IN_PIXELS = 200;
const ADVENT_NUMBER_BASELINE_IN_PIXELS = 7;
const ADVENT_NUMBER_INSET_IN_PIXELS = 26;
const BONUS_PAGE_WIDTH_IN_PIXELS = 720;
const COVER_STAR_INNER_RATIO = 0.42;
const INDEX_PAGE_DRAWING_COUNT = 24;
const BONUS_VIEW_BOX = '0 0 720 1018';
export const DRAWING_VIEW_BOX = '0 0 720 900';
export const bookCoverStars = [
  { column: 180, radius: 2.4, row: 22 },
  { column: 160, radius: 3.2, row: 90 },
  { column: 30, radius: 2.2, row: 120 },
  { column: 190, radius: 2.6, row: 150 },
  { column: 14, radius: 3, row: 200 },
  { column: 100, radius: 2, row: 12 },
  { column: 120, radius: 1.8, row: 140 },
] as const;
const certificateTexts = [
  {
    className: 'overlay-certificate',
    column: 360,
    isCentered: true,
    row: 420,
    text: bookCopy.text.bookCertificateTitleFirstLine,
  },
  {
    className: 'overlay-certificate',
    column: 360,
    isCentered: true,
    row: 474,
    text: bookCopy.text.bookCertificateTitleSecondLine,
  },
  {
    className: 'overlay-subtitle',
    column: 360,
    isCentered: true,
    row: 540,
    text: bookCopy.text.bookCertificateDedication,
  },
  {
    className: 'overlay-subtitle',
    column: 360,
    isCentered: true,
    row: 652,
    text: bookCopy.text.bookCertificateReasonFirstLine,
  },
  {
    className: 'overlay-subtitle',
    column: 360,
    isCentered: true,
    row: 686,
    text: bookCopy.text.bookCertificateReasonSecondLine,
  },
  {
    className: 'overlay-label',
    column: 215,
    isCentered: true,
    row: 872,
    text: bookCopy.text.bookCertificateDate,
  },
  {
    className: 'overlay-label',
    column: 505,
    isCentered: true,
    row: 872,
    text: bookCopy.text.bookCertificateSignature,
  },
] as const;
const ownerTexts = [
  {
    className: 'overlay-banner',
    column: 360,
    isCentered: true,
    row: 342,
    text: bookCopy.text.bookOwnerBanner,
  },
  {
    className: 'overlay-label',
    column: 230,
    isCentered: false,
    row: 640,
    text: bookCopy.text.bookOwnerAge,
  },
] as const;
const adventTexts = [
  {
    className: 'overlay-title',
    column: 360,
    isCentered: true,
    row: 118,
    text: bookCopy.text.bookAdventTitle,
  },
  {
    className: 'overlay-subtitle',
    column: 360,
    isCentered: true,
    row: 166,
    text: bookCopy.text.bookAdventSubtitle,
  },
] as const;

export function adventSheet(assets: BookAssets): string {
  const cellWidth =
    (BONUS_PAGE_WIDTH_IN_PIXELS -
      ADVENT_GRID_LEFT_IN_PIXELS * ADVENT_GRID_SIDE_COUNT -
      ADVENT_GAP_IN_PIXELS * (ADVENT_COLUMN_COUNT - 1)) /
    ADVENT_COLUMN_COUNT;
  const days: string[] = [];
  for (let index = 0; index < ADVENT_DAY_COUNT; index += 1) {
    const column = index % ADVENT_COLUMN_COUNT;
    const row = Math.trunc(index / ADVENT_COLUMN_COUNT);
    const left =
      ADVENT_GRID_LEFT_IN_PIXELS +
      column * (cellWidth + ADVENT_GAP_IN_PIXELS) +
      ADVENT_NUMBER_INSET_IN_PIXELS;
    const top =
      ADVENT_GRID_TOP_IN_PIXELS +
      row * (ADVENT_CELL_HEIGHT_IN_PIXELS + ADVENT_GAP_IN_PIXELS) +
      ADVENT_NUMBER_INSET_IN_PIXELS;
    days.push(
      overlayText({
        className: 'overlay-day',
        column: left.toFixed(1),
        isCentered: true,
        row: (top + ADVENT_NUMBER_BASELINE_IN_PIXELS).toFixed(1),
        text: String(index + 1),
      }),
    );
  }
  return bonusSheet(
    artUrl(assets, 'bonus-advent'),
    [adventTexts.map((text) => overlayText(text)), days].flat(),
  );
}

export function castSheet(assets: BookAssets): string {
  const members = castMembers.map(
    ({ drawingId, name, role }) =>
      `<div class="cast-member">${castPortraitHtml(assets, drawingId)}<p class="cast-name">${escapeHtml(name)}</p><p class="cast-role">${escapeHtml(role)}</p></div>`,
  );
  const bookCastTitleHtml = escapeHtml(bookCopy.text.bookCastTitle);
  const bookCastIntroHtml = escapeHtml(bookCopy.text.bookCastIntro);
  return `<section class="sheet text-sheet"><h2 class="page-heading">${bookCastTitleHtml}</h2><p class="intro-small">${bookCastIntroHtml}</p><div class="cast-grid">${members.join('')}</div></section>`;
}

export function castPortraitHtml(assets: Pick<BookAssets, 'artFolder'>, drawingId: string): string {
  return `<div class="cast-portrait" data-portrait="${drawingId}"><img alt="" class="cast-portrait-image" src="${artUrl(assets, colorVariant(drawingId))}"></div>`;
}

export function castStyles(): string {
  return castMembers
    .map((member) => {
      const { left, top, width } = portraitPlacement(member);
      return `.cast-portrait[data-portrait="${member.drawingId}"] .cast-portrait-image { left: ${left}; top: ${top}; width: ${width}; }`;
    })
    .join('\n');
}

export function certificateSheet(assets: BookAssets): string {
  return bonusSheet(
    artUrl(assets, 'bonus-certificate'),
    certificateTexts.map((text) => overlayText(text)),
  );
}

export function closingSheet(assets: BookAssets): string {
  const bookClosingTitleHtml = escapeHtml(bookCopy.text.bookClosingTitle);
  const bookClosingTextHtml = escapeHtml(bookCopy.text.bookClosingText);
  const bookClosingHelpHtml = copyHtml(bookClosingHelp, strongHtml(ebook.supportEmail));
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const invite = siteInviteHtml({
    lead: bookCopy.text.bookClosingInviteLead,
    source: PrintedSource.BOOK,
    text: bookCopy.text.bookClosingInviteText,
  });
  return `<section class="sheet text-sheet closing"><img alt="" class="closing-art" src="${artUrl(assets, colorVariant('tree-friends'))}"><h2 class="page-heading center">${bookClosingTitleHtml}</h2><p class="intro center">${bookClosingTextHtml}</p><p class="help center">${bookClosingHelpHtml}</p>${invite}<p class="closing-brand">${bookNameHtml}</p></section>`;
}

export function coverStarsSvg(stars: ReadonlyArray<CoverStar>): string {
  return `<svg class="fill-parent" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">${starShapesSvg(stars)}<ellipse class="cover-hill" cx="105" cy="330" rx="190" ry="90"/></svg>`;
}

export function indexSheets(assets: BookAssets): string {
  const cells = gameDrawings.map(
    ({ id, level, title }, index) =>
      `<div class="thumb"><img alt="" class="thumb-image" src="${thumbnailUrl(assets, id)}"><p class="thumb-title"><span class="drawing-number">${String(index + 1)}</span>${escapeHtml(title)} ${levelStarsHtml(level, 'level-stars')}</p></div>`,
  );
  const sheets = pageGroups(cells, INDEX_PAGE_DRAWING_COUNT).map((pageCells, index) => {
    const heading =
      index === 0 ? bookCopy.text.bookIndexTitle : bookCopy.text.bookIndexContinuedTitle;
    return `<section class="sheet text-sheet"><h2 class="page-heading">${escapeHtml(heading)}</h2><div class="thumb-grid">${pageCells.join('')}</div></section>`;
  });
  return sheets.join('');
}

export function ownerSheet(assets: BookAssets): string {
  return bonusSheet(
    artUrl(assets, 'bonus-owner'),
    ownerTexts.map((text) => overlayText(text)),
  );
}

export function pageGroups<T>(
  items: ReadonlyArray<T>,
  pageSize: number,
): ReadonlyArray<ReadonlyArray<T>> {
  const groups: T[][] = [];
  for (let start = 0; start < items.length; start += pageSize) {
    groups.push(items.slice(start, start + pageSize));
  }
  return groups;
}

export function starShapesSvg(stars: ReadonlyArray<CoverStar>): string {
  return stars
    .map(
      ({ column, radius, row }) =>
        `<path class="star" d="${starPath(column, row, radius, radius * COVER_STAR_INNER_RATIO)}"/>`,
    )
    .join('');
}

function bonusSheet(artSource: string, texts: ReadonlyArray<string>): string {
  return `<section class="sheet"><img alt="" class="fill-parent" src="${artSource}"><svg class="fill-parent" viewBox="${BONUS_VIEW_BOX}" xmlns="http://www.w3.org/2000/svg">${texts.join('')}</svg></section>`;
}

function overlayText({ className, column, isCentered, row, text }: OverlayText): string {
  const anchor = isCentered ? ' text-anchor="middle"' : '';
  return `<text class="${className}"${anchor} x="${String(column)}" y="${String(row)}">${escapeHtml(text)}</text>`;
}

type CoverStar = { column: number; radius: number; row: number };

type OverlayText = {
  className: string;
  column: number | string;
  isCentered: boolean;
  row: number | string;
  text: string;
};
