import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import { bulletListHtml, howToCardHtml } from '#build/book-sheets';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import { giftTagCount } from '#build/gift-tags';
import { greetingCardCount } from '#build/greeting-cards';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { levelStarsHtml } from '#build/level-stars';
import { logoHtml } from '#build/logo';
import { SpriteName } from '#drawing/sprites/sprite';
import {
  bookCopy,
  bookHelp,
  bookHowToLevelDetailed,
  bookHowToLevelSimple,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  crispimMailPrintPaper,
} from '#source/copy';
import { ebook } from '#source/ebook';
import { DrawingLevel } from '#source/game-drawings';
import {
  BOOK_MAXIMUM_AGE_IN_YEARS,
  BOOK_MINIMUM_AGE_IN_YEARS,
  DETAILED_DRAWING_MINIMUM_AGE_IN_YEARS,
  SIMPLE_DRAWING_MAXIMUM_AGE_IN_YEARS,
  STURDY_PAPER_WEIGHT_IN_GRAMS,
} from '#source/store-numbers';

const introCards = [
  {
    items: [
      bookCopy.text.crispimMailContentsLetter,
      bookCopy.text.crispimMailContentsReply,
      bookCopy.text.crispimMailContentsCertificate,
      crispimMailContentsTags(giftTagCount),
      crispimMailContentsColoringCards(greetingCardCount),
      bookCopy.text.crispimMailContentsGiftCard,
    ],
    title: bookCopy.text.crispimMailContentsTitle,
  },
  {
    items: [
      bookCopy.text.bookHowToPrintSheet,
      bookCopy.text.bookHowToPrintFit,
      crispimMailPrintPaper(STURDY_PAPER_WEIGHT_IN_GRAMS),
      bookCopy.text.crispimMailPrintColor,
    ],
    title: bookCopy.text.bookHowToPrintTitle,
  },
  {
    items: [
      bookCopy.text.crispimMailCutLines,
      bookCopy.text.crispimMailCutHole,
      bookCopy.text.crispimMailCutNames,
    ],
    title: bookCopy.text.crispimMailCutTitle,
  },
] as const;
const levelItems = [
  {
    level: DrawingLevel.SIMPLE,
    text: bookHowToLevelSimple(BOOK_MINIMUM_AGE_IN_YEARS, SIMPLE_DRAWING_MAXIMUM_AGE_IN_YEARS),
  },
  {
    level: DrawingLevel.DETAILED,
    text: bookHowToLevelDetailed(DETAILED_DRAWING_MINIMUM_AGE_IN_YEARS, BOOK_MAXIMUM_AGE_IN_YEARS),
  },
] as const;
const useItems = [bookCopy.text.crispimMailUseLetter, bookCopy.text.crispimMailUseReply] as const;
export const introPoses = [
  SpriteName.RUBI_ORNAMENT,
  SpriteName.CRISPIM_PACKING_SACK,
  SpriteName.ALGODAO_CANDY_CANE,
] as const;

export function crispimMailIntroSheet(assets: CrispimMailAssets): string {
  const cards = introCards.map(({ items, title }) => howToCardHtml(title, bulletListHtml(items)));
  const levels = levelItems
    .map(({ level, text }) => `<li>${levelStarsHtml(level, 'level')}${escapeHtml(text)}</li>`)
    .join('');
  const useCard = howToCardHtml(
    bookCopy.text.crispimMailUseTitle,
    `${bulletListHtml(useItems)}<ul class="levels">${levels}</ul>`,
  );
  const poses = introPoses.map((name) => `<img alt="" src="${colorPoseUrl(assets, name)}">`);
  const crispimMailNameHtml = escapeHtml(bookCopy.text.crispimMailName);
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const crispimMailIntroHtml = escapeHtml(bookCopy.text.crispimMailIntro);
  const bookHelpHtml = copyHtml(bookHelp, strongHtml(ebook.supportEmail));
  const heading = `<div class="kit-heading"><div class="kit-title"><p class="kit-kicker">${crispimMailNameHtml}</p><h1 class="kit-brand">${bookNameHtml}</h1></div><div class="kit-cast">${poses.join('')}</div></div>`;
  return `<section class="sheet text-sheet">${heading}<p class="intro">${crispimMailIntroHtml}</p><div class="how-grid">${cards.join('')}${useCard}</div><p class="help">${bookHelpHtml}</p></section>`;
}
