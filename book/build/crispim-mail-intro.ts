import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import { bulletListHtml, howToCardHtml } from '#build/book-sheets';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import { GIFT_TAG_COUNT } from '#build/gift-tags';
import { GREETING_CARD_COUNT } from '#build/greeting-cards';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { levelNotes } from '#build/level-notes';
import { levelStarsHtml } from '#build/level-stars';
import { logoHtml } from '#build/logo';
import { SpriteName } from '#drawing/sprites/sprite';
import {
  bookCopy,
  bookHelp,
  crispimMailContentsColoringCards,
  crispimMailContentsTags,
  crispimMailPrintPaper,
} from '#source/copy';
import { ebook } from '#source/ebook';
import { paperWeightsInGrams } from '#source/paper-weights';

const introCards = [
  {
    items: [
      bookCopy.text.crispimMailContentsLetter,
      bookCopy.text.crispimMailContentsReply,
      bookCopy.text.crispimMailContentsCertificate,
      crispimMailContentsTags(GIFT_TAG_COUNT),
      crispimMailContentsColoringCards(GREETING_CARD_COUNT),
      bookCopy.text.crispimMailContentsGiftCard,
    ],
    title: bookCopy.text.crispimMailContentsTitle,
  },
  {
    items: [
      bookCopy.text.bookHowToPrintSheet,
      bookCopy.text.bookHowToPrintFit,
      crispimMailPrintPaper(paperWeightsInGrams.sturdy),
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
const useItems = [bookCopy.text.crispimMailUseLetter, bookCopy.text.crispimMailUseReply] as const;
export const introPoses = [
  SpriteName.RUBI_ORNAMENT,
  SpriteName.CRISPIM_PACKING_SACK,
  SpriteName.ALGODAO_CANDY_CANE,
] as const;

export function crispimMailIntroSheet(assets: CrispimMailAssets): string {
  const cards = introCards.map(({ items, title }) => howToCardHtml(title, bulletListHtml(items)));
  const levels = levelNotes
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
