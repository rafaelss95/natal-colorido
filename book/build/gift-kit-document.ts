import type { GiftKitAssets } from '#build/gift-kit-assets.ts';
import { giftCardHtml, giftCardPages, giftCardPoses, giftCardStyles } from '#build/gift-card.ts';
import { giftKitIntroSheet, introPoses } from '#build/gift-kit-intro.ts';
import { kitPageHtml } from '#build/gift-kit-page.ts';
import { giftTagPages, tagPoses } from '#build/gift-tags.ts';
import { greetingCardPages } from '#build/greeting-cards.ts';
import { htmlDocument, styleSheet } from '#build/html-document.ts';
import { castStyles } from '#build/shared-sheets.ts';
import { bookCopy } from '#source/copy.ts';

const FIRST_NUMBERED_PAGE_NUMBER = 2;
export const giftKitColorPoses = [...new Set([giftCardPoses, tagPoses, introPoses].flat())];

export function giftCardDocument(assets: GiftKitAssets): string {
  return htmlDocument({
    body: giftCardHtml(assets),
    styles: giftKitStyles(),
    title: bookCopy.text.giftKitCardTitle,
  });
}

export function giftKitDocument(assets: GiftKitAssets): string {
  const pages = [giftCardPages(assets), giftTagPages(assets), greetingCardPages(assets)].flat();
  const numberedPages = pages.map((page, index) =>
    kitPageHtml(page, index + FIRST_NUMBERED_PAGE_NUMBER),
  );
  return htmlDocument({
    body: [giftKitIntroSheet(assets), numberedPages].flat().join(''),
    styles: giftKitStyles(),
    title: bookCopy.text.giftKitName,
  });
}

function giftKitStyles(): ReadonlyArray<string> {
  return [styleSheet('book.css'), styleSheet('gift-kit.css'), castStyles(), giftCardStyles()];
}
