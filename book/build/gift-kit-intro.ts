import type { GiftKitAssets } from '#build/gift-kit-assets.ts';
import { bulletListHtml, howToCardHtml } from '#build/book-sheets.ts';
import { colorPoseUrl } from '#build/gift-kit-assets.ts';
import { giftTagCount } from '#build/gift-tags.ts';
import { greetingCardCount } from '#build/greeting-cards.ts';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text.ts';
import { logoHtml } from '#build/logo.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';
import { bookCopy, formatCopyText } from '#source/copy.ts';
import { ebook } from '#source/ebook.ts';

const introCards = [
  {
    items: [
      bookCopy.text.giftKitContentsCard,
      bookCopy.text.giftKitContentsImage,
      formatCopyText(bookCopy.text.giftKitContentsTags, { count: giftTagCount }),
      formatCopyText(bookCopy.text.giftKitContentsColoringCards, { count: greetingCardCount }),
    ],
    title: bookCopy.text.giftKitContentsTitle,
  },
  {
    items: [
      bookCopy.text.bookHowToPrintSheet,
      bookCopy.text.bookHowToPrintFit,
      bookCopy.text.giftKitPrintPaper,
      bookCopy.text.giftKitPrintColor,
    ],
    title: bookCopy.text.bookHowToPrintTitle,
  },
  {
    items: [
      bookCopy.text.giftKitCutLines,
      bookCopy.text.giftKitCutHole,
      bookCopy.text.giftKitCutNames,
    ],
    title: bookCopy.text.giftKitCutTitle,
  },
  {
    items: [
      bookCopy.text.giftKitGiveCard,
      bookCopy.text.giftKitGiveTags,
      bookCopy.text.giftKitGiveColoring,
    ],
    title: bookCopy.text.giftKitGiveTitle,
  },
] as const;
export const introPoses = [
  SpriteName.RUBI_06,
  SpriteName.CRISPIM_08,
  SpriteName.ALGODAO_09,
] as const;

export function giftKitIntroSheet(assets: GiftKitAssets): string {
  const cards = introCards.map(({ items, title }) => howToCardHtml(title, bulletListHtml(items)));
  const poses = introPoses.map((name) => `<img alt="" src="${colorPoseUrl(assets, name)}">`);
  const giftKitTitleHtml = escapeHtml(bookCopy.text.giftKitTitle);
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const giftKitIntroHtml = escapeHtml(bookCopy.text.giftKitIntro);
  const bookHelpHtml = copyHtml(bookCopy.text.bookHelp, { email: strongHtml(ebook.supportEmail) });
  const heading = `<div class="kit-heading"><div class="kit-title"><p class="kit-kicker">${giftKitTitleHtml}</p><h1 class="kit-brand">${bookNameHtml}</h1></div><div class="kit-cast">${poses.join('')}</div></div>`;
  return `<section class="sheet text-sheet">${heading}<p class="intro">${giftKitIntroHtml}</p><div class="how-grid">${cards.join('')}</div><p class="help">${bookHelpHtml}</p></section>`;
}
