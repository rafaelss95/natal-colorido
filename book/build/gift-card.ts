import type { GiftKitAssets } from '#build/gift-kit-assets.ts';
import type { KitPage } from '#build/gift-kit-page.ts';
import { colorPoseUrl } from '#build/gift-kit-assets.ts';
import { nameLinesHtml } from '#build/gift-kit-page.ts';
import { copyHtml, escapeHtml } from '#build/html-text.ts';
import { logoHtml } from '#build/logo.ts';
import { starShapesSvg } from '#build/shared-sheets.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';
import { bookCopy } from '#source/copy.ts';
import { gameDrawings } from '#source/game-library.ts';

const CARD_HEIGHT_IN_PIXELS = 750;
const CARD_WIDTH_IN_PIXELS = 600;
const IMAGE_WIDTH_IN_PIXELS = 1080;
const cardPoses = [
  { className: 'card-pose-side', name: SpriteName.RUBI_01 },
  { className: 'card-pose-center', name: SpriteName.CRISPIM_07 },
  { className: 'card-pose-side', name: SpriteName.ALGODAO_03 },
] as const;
const cardStars = [
  { column: 62, radius: 12, row: 72 },
  { column: 540, radius: 14, row: 66 },
  { column: 104, radius: 7, row: 160 },
  { column: 500, radius: 8, row: 172 },
  { column: 50, radius: 9, row: 300 },
  { column: 552, radius: 10, row: 292 },
  { column: 46, radius: 6, row: 390 },
  { column: 556, radius: 6, row: 400 },
] as const;
export const giftCardImage = {
  pixelRatio: IMAGE_WIDTH_IN_PIXELS / CARD_WIDTH_IN_PIXELS,
  viewport: { height: CARD_HEIGHT_IN_PIXELS, width: CARD_WIDTH_IN_PIXELS },
} as const;
export const giftCardPoses = cardPoses.map(({ name }) => name);

export function giftCardHtml(assets: GiftKitAssets): string {
  const viewBox = `0 0 ${String(CARD_WIDTH_IN_PIXELS)} ${String(CARD_HEIGHT_IN_PIXELS)}`;
  const backdrop = `<svg class="card-backdrop" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">${starShapesSvg(cardStars, 'card-star')}<ellipse class="card-hill" cx="300" cy="930" rx="560" ry="310"/></svg>`;
  const poses = cardPoses.map(
    ({ className, name }) =>
      `<img alt="" class="${className}" src="${colorPoseUrl(assets, name)}">`,
  );
  const giftKitCardKickerHtml = escapeHtml(bookCopy.text.giftKitCardKicker);
  const giftKitCardTitleHtml = escapeHtml(bookCopy.text.giftKitCardTitle);
  const bookNameHtml = logoHtml(bookCopy.text.bookName);
  const bookCoverLeadHtml = copyHtml(bookCopy.text.bookCoverLead, {
    count: String(gameDrawings.length),
  });
  const heading = `<div class="card-heading"><p class="kit-kicker">${giftKitCardKickerHtml}</p><h1 class="card-title">${giftKitCardTitleHtml}</h1></div>`;
  const brand = `<div class="card-brand"><p class="kit-brand">${bookNameHtml}</p><p class="card-lead">${bookCoverLeadHtml}</p></div>`;
  return `<div class="gift-card">${backdrop}<div class="card-content"><div class="card-top">${heading}${brand}</div><div class="card-bottom"><div class="card-cast">${poses.join('')}</div>${nameLinesHtml()}</div></div></div>`;
}

export function giftCardPages(assets: GiftKitAssets): ReadonlyArray<KitPage> {
  return [
    {
      content: `<div class="cut-frame">${giftCardHtml(assets)}</div>`,
      title: bookCopy.text.giftKitCardPageTitle,
    },
  ];
}

export function giftCardStyles(): string {
  return `.gift-card { height: ${String(CARD_HEIGHT_IN_PIXELS)}px; width: ${String(CARD_WIDTH_IN_PIXELS)}px; }`;
}
