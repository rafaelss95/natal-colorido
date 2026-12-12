import type { GiftKitAssets } from '#build/gift-kit-assets.ts';
import type { KitPage } from '#build/gift-kit-page.ts';
import { linePoseUrl } from '#build/gift-kit-assets.ts';
import { nameLinesHtml, pageGroups } from '#build/gift-kit-page.ts';
import { escapeHtml } from '#build/html-text.ts';
import { bookCopy } from '#source/copy.ts';

const PAGE_CARD_COUNT = 4;
const greetingCards = [
  { greeting: bookCopy.text.giftKitGreetingMerryChristmas, pose: 'crispim-07' },
  { greeting: bookCopy.text.giftKitGreetingHappyHolidays, pose: 'rubi-04' },
  { greeting: bookCopy.text.giftKitGreetingJoy, pose: 'algodao-04' },
  { greeting: bookCopy.text.giftKitGreetingHug, pose: 'crispim-05' },
  { greeting: bookCopy.text.giftKitGreetingSweet, pose: 'rubi-08' },
  { greeting: bookCopy.text.giftKitGreetingGift, pose: 'crispim-06' },
  { greeting: bookCopy.text.giftKitGreetingShine, pose: 'algodao-05' },
  { greeting: bookCopy.text.giftKitGreetingDreams, pose: 'rubi-07' },
] as const;
export const greetingCardCount = greetingCards.length;

export function greetingCardPages(assets: GiftKitAssets): ReadonlyArray<KitPage> {
  return pageGroups(greetingCards, PAGE_CARD_COUNT).map((cards) => ({
    content: `<div class="greeting-grid">${cards.map((card) => greetingCardHtml(assets, card)).join('')}</div>`,
    title: bookCopy.text.giftKitColoringPageTitle,
  }));
}

function greetingCardHtml(assets: GiftKitAssets, { greeting, pose }: GreetingCard): string {
  return `<div class="greeting-card"><div class="greeting-frame"><p class="greeting-text">${escapeHtml(greeting)}</p><div class="greeting-art"><img alt="" src="${linePoseUrl(assets, pose)}"></div>${nameLinesHtml()}</div></div>`;
}

type GreetingCard = { greeting: string; pose: string };
