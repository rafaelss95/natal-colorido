import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import { bulletListHtml, howToCardHtml } from '#build/book-sheets';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import { giftTagCount } from '#build/gift-tags';
import { greetingCardCount } from '#build/greeting-cards';
import { copyHtml, escapeHtml, strongHtml } from '#build/html-text';
import { logoHtml } from '#build/logo';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy, formatCopyText } from '#source/copy';
import { ebook } from '#source/ebook';

const introCards = [
  {
    items: [
      bookCopy.text.crispimMailContentsLetter,
      bookCopy.text.crispimMailContentsReply,
      bookCopy.text.crispimMailContentsCertificate,
      formatCopyText(bookCopy.text.crispimMailContentsTags, { count: giftTagCount }),
      formatCopyText(bookCopy.text.crispimMailContentsColoringCards, { count: greetingCardCount }),
      bookCopy.text.crispimMailContentsGiftCard,
    ],
    title: bookCopy.text.crispimMailContentsTitle,
  },
  {
    items: [
      bookCopy.text.bookHowToPrintSheet,
      bookCopy.text.bookHowToPrintFit,
      bookCopy.text.crispimMailPrintPaper,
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
  {
    items: [
      bookCopy.text.crispimMailUseLetter,
      bookCopy.text.crispimMailUseReply,
      bookCopy.text.crispimMailUseCards,
    ],
    title: bookCopy.text.crispimMailUseTitle,
  },
] as const;
export const introPoses = [
  SpriteName.RUBI_06,
  SpriteName.CRISPIM_08,
  SpriteName.ALGODAO_09,
] as const;

export function crispimMailIntroSheet(assets: CrispimMailAssets): string {
  const cards = introCards.map(({ items, title }) => howToCardHtml(title, bulletListHtml(items)));
  const poses = introPoses.map((name) => `<img alt="" src="${colorPoseUrl(assets, name)}">`);
  const crispimMailNameHtml = escapeHtml(bookCopy.text.crispimMailName);
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const crispimMailIntroHtml = escapeHtml(bookCopy.text.crispimMailIntro);
  const bookHelpHtml = copyHtml(bookCopy.text.bookHelp, { email: strongHtml(ebook.supportEmail) });
  const heading = `<div class="kit-heading"><div class="kit-title"><p class="kit-kicker">${crispimMailNameHtml}</p><h1 class="kit-brand">${bookNameHtml}</h1></div><div class="kit-cast">${poses.join('')}</div></div>`;
  return `<section class="sheet text-sheet">${heading}<p class="intro">${crispimMailIntroHtml}</p><div class="how-grid">${cards.join('')}</div><p class="help">${bookHelpHtml}</p></section>`;
}
