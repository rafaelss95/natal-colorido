import { giftTagCount } from '#build/gift-tags';
import { greetingCardCount } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import { logoHtml } from '#build/logo';
import { coverStarsSvg } from '#build/shared-sheets';
import { ageNote, bookCopy, crispimMailCoverBonus } from '#source/copy';
import { BOOK_MAXIMUM_AGE_IN_YEARS, BOOK_MINIMUM_AGE_IN_YEARS } from '#source/store-numbers';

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
const identifierPattern = /(?<prefix>\sid="|href="#)/gu;

export function crispimMailCoverSheet(pages: ReadonlyArray<string>): string {
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const titleFirstLineHtml = escapeHtml(bookCopy.text.crispimMailCoverTitleFirstLine);
  const titleSecondLineHtml = escapeHtml(bookCopy.text.crispimMailCoverTitleSecondLine);
  const leadHtml = escapeHtml(bookCopy.text.crispimMailCoverLead);
  const badgeHtml = escapeHtml(ageNote(BOOK_MINIMUM_AGE_IN_YEARS, BOOK_MAXIMUM_AGE_IN_YEARS));
  const bonusHtml = escapeHtml(crispimMailCoverBonus(greetingCardCount, giftTagCount));
  const cards = coverCardPositions.map((position, index) => {
    const pageHtml = (pages[index] ?? '').replaceAll(identifierPattern, '$<prefix>cover-');
    return `<div class="cover-card cover-card-${position} cover-page"><div class="cover-page-sheet">${pageHtml}</div></div>`;
  });
  return `<section class="sheet cover">${coverStarsSvg(coverStars)}<div class="cover-top"><p class="cover-logo">${bookNameHtml}</p><h1 class="cover-title">${titleFirstLineHtml}<br>${titleSecondLineHtml}</h1><p class="cover-lead">${leadHtml}</p></div><div class="cover-cards">${cards.join('')}</div><div class="cover-bottom"><p class="cover-badge">${badgeHtml}</p><p class="cover-bonus">${bonusHtml}</p></div></section>`;
}
