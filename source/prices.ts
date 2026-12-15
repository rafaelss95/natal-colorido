import { gameDrawings } from '#source/game-drawings';

const OFFER_PRICE_PERCENT = 50.07;
const PERCENT_COUNT = 100;
const REGULAR_PRICE_IN_CENTS = 2990;
const offerPriceInCents = Math.round(
  (REGULAR_PRICE_IN_CENTS * OFFER_PRICE_PERCENT) / PERCENT_COUNT,
);

export const prices = {
  discountPercent: Math.round((1 - offerPriceInCents / REGULAR_PRICE_IN_CENTS) * PERCENT_COUNT),
  offerInCents: offerPriceInCents,
  offerPerDrawingInCents: Math.round(offerPriceInCents / gameDrawings.length),
  regularInCents: REGULAR_PRICE_IN_CENTS,
  regularPerDrawingInCents: Math.round(REGULAR_PRICE_IN_CENTS / gameDrawings.length),
} as const;
