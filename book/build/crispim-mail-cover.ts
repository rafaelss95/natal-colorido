import { GIFT_TAG_COUNT } from '#build/gift-tags';
import { GREETING_CARD_COUNT } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import { logoHtml } from '#build/logo';
import { coverStarsSvg } from '#build/shared-sheets';
import { ageRangesInYears } from '#source/age-ranges';
import { ageNote, bookCopy, crispimMailCoverBonus } from '#source/copy';

const coverCardPositions = ['left', 'center', 'right'] as const;
const coverStars = [
  { column: 150, radius: 2.6, row: 26 },
  { column: 186, radius: 3.2, row: 58 },
  { column: 172, radius: 2, row: 104 },
  { column: 22, radius: 2.4, row: 140 },
  { column: 194, radius: 2.8, row: 160 },
  { column: 12, radius: 3, row: 214 },
  { column: 118, radius: 1.8, row: 12 },
  { column: 98, radius: 2, row: 150 },
] as const;
const IDENTIFIER_PATTERN = /(?<prefix>\sid="|href="#)/gu;

export function crispimMailCoverSheet(pages: ReadonlyArray<string>): string {
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const titleFirstLineHtml = escapeHtml(bookCopy.text.crispimMailCoverTitleFirstLine);
  const titleSecondLineHtml = escapeHtml(bookCopy.text.crispimMailCoverTitleSecondLine);
  const leadHtml = escapeHtml(bookCopy.text.crispimMailCoverLead);
  const badgeHtml = escapeHtml(
    ageNote(ageRangesInYears.book.minimum, ageRangesInYears.book.maximum),
  );
  const bonusHtml = escapeHtml(crispimMailCoverBonus(GREETING_CARD_COUNT, GIFT_TAG_COUNT));
  const cards = coverCardPositions.map((position, index) => {
    const pageHtml = (pages[index] ?? '').replaceAll(IDENTIFIER_PATTERN, '$<prefix>cover-');
    return `<div class="cover-card cover-card-${position} cover-page" data-position="${position}"><div class="cover-page-sheet">${pageHtml}</div></div>`;
  });
  return `<section class="sheet cover" data-part="kit-cover">${coverStarsSvg(coverStars)}<div class="cover-top"><p class="cover-logo">${bookNameHtml}</p><h1 class="cover-title">${titleFirstLineHtml}<br>${titleSecondLineHtml}</h1><p class="cover-lead">${leadHtml}</p></div><div class="cover-cards">${cards.join('')}</div><div class="cover-bottom"><p class="cover-badge">${badgeHtml}</p><p class="cover-bonus">${bonusHtml}</p></div></section>`;
}
