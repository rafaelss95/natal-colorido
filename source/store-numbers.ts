const DRAWING_COUNT = 48;
const OFFER_PRICE_PERCENT = 50.07;
const PERCENT_COUNT = 100;
const REGULAR_PRICE_IN_CENTS = 2990;
const offerPriceInCents = Math.round(
  (REGULAR_PRICE_IN_CENTS * OFFER_PRICE_PERCENT) / PERCENT_COUNT,
);

export const storeNumbers = {
  agesInYears: {
    book: { maximum: 8, minimum: 2 },
    detailedDrawingMinimum: 5,
    paintByNumberMinimum: 4,
    simpleDrawingMaximum: 4,
  },
  discountPercent: Math.round((1 - offerPriceInCents / REGULAR_PRICE_IN_CENTS) * PERCENT_COUNT),
  drawingCount: DRAWING_COUNT,
  firstColorNumber: 1,
  guaranteeInDays: 7,
  offerLastDayNumber: 24,
  paperWeightsInGrams: { paint: 120, sturdy: 180 },
  pricesInCents: {
    offer: offerPriceInCents,
    offerPerDrawing: Math.round(offerPriceInCents / DRAWING_COUNT),
    regular: REGULAR_PRICE_IN_CENTS,
    regularPerDrawing: Math.round(REGULAR_PRICE_IN_CENTS / DRAWING_COUNT),
  },
  privacyPolicyUpdateDate: new Date('2026-12-13T12:00:00-03:00'),
} as const;
