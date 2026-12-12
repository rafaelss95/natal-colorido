import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import { crispimMailCoverSheet } from '#build/crispim-mail-cover';
import { crispimMailIntroSheet, introPoses } from '#build/crispim-mail-intro';
import { kitPageHtml } from '#build/crispim-mail-page';
import { crispimReplyPages, replyPoses } from '#build/crispim-reply';
import { giftCardHtml, giftCardPages, giftCardPoses, giftCardStyles } from '#build/gift-card';
import { giftTagPages, tagPoses } from '#build/gift-tags';
import { greetingCardPages } from '#build/greeting-cards';
import { htmlDocument, styleSheet } from '#build/html-document';
import { letterToCrispimPages } from '#build/letter-to-crispim';
import { certificatePoses, niceListCertificatePages } from '#build/nice-list-certificate';
import { castStyles } from '#build/shared-sheets';
import { bookCopy } from '#source/copy';

const FIRST_NUMBERED_PAGE_NUMBER = 3;
export const crispimMailColorPoses = [
  ...new Set([introPoses, replyPoses, certificatePoses, tagPoses, giftCardPoses].flat()),
];

export function crispimMailDocument(assets: CrispimMailAssets): string {
  const letterPages = letterToCrispimPages(assets);
  const replyPages = crispimReplyPages(assets);
  const certificatePages = niceListCertificatePages(assets);
  const pages = [
    letterPages,
    replyPages,
    certificatePages,
    giftTagPages(assets),
    greetingCardPages(assets),
    giftCardPages(assets),
  ].flat();
  const numberedPages = pages.map((page, index) =>
    kitPageHtml(page, index + FIRST_NUMBERED_PAGE_NUMBER),
  );
  const coverPages = [letterPages, certificatePages, replyPages].flatMap(([page]) =>
    page == null ? [] : [kitPageHtml(page, pages.indexOf(page) + FIRST_NUMBERED_PAGE_NUMBER)],
  );
  return htmlDocument({
    body: [crispimMailCoverSheet(coverPages), crispimMailIntroSheet(assets), numberedPages]
      .flat()
      .join(''),
    styles: crispimMailStyles(),
    title: bookCopy.text.crispimMailName,
  });
}

export function giftCardDocument(assets: CrispimMailAssets): string {
  return htmlDocument({
    body: giftCardHtml(assets),
    styles: crispimMailStyles(),
    title: bookCopy.text.crispimMailGiftCardTitle,
  });
}

function crispimMailStyles(): ReadonlyArray<string> {
  return [styleSheet('book.css'), styleSheet('crispim-mail.css'), castStyles(), giftCardStyles()];
}
