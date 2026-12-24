import { gameDrawings } from '#source/game-drawings';
import { PricePhase } from '#source/offer-calendar';

export const CENTS_PER_REAL_COUNT = 100;
const OFFER_PRICE_PERCENT = 50.07;
const PERCENT_COUNT = 100;
const REGULAR_PRICE_IN_CENTS = 2990;
const OFFER_PRICE_IN_CENTS = Math.round(
  (REGULAR_PRICE_IN_CENTS * OFFER_PRICE_PERCENT) / PERCENT_COUNT,
);
export const prices = {
  discountPercent: Math.round((1 - OFFER_PRICE_IN_CENTS / REGULAR_PRICE_IN_CENTS) * PERCENT_COUNT),
  offerInCents: OFFER_PRICE_IN_CENTS,
  offerPerDrawingInCents: Math.round(OFFER_PRICE_IN_CENTS / gameDrawings.length),
  regularInCents: REGULAR_PRICE_IN_CENTS,
  regularPerDrawingInCents: Math.round(REGULAR_PRICE_IN_CENTS / gameDrawings.length),
} as const;

export function priceInCentsDuring(phase: PricePhase): number {
  switch (phase) {
    case PricePhase.LAST_DAY:
    case PricePhase.LAST_DAYS:
    case PricePhase.OFFER:
      return prices.offerInCents;
    case PricePhase.REGULAR:
      return prices.regularInCents;
  }
}
