import { expect, test } from 'vitest';
import { PricePhase } from '#source/offer-calendar';
import { priceInCentsDuring, prices } from '#source/prices';

test('every phase of the offer charges the offer price, and the rest of the year the regular one', () => {
  for (const phase of [PricePhase.LAST_DAY, PricePhase.LAST_DAYS, PricePhase.OFFER]) {
    expect(priceInCentsDuring(phase)).toBe(prices.offerInCents);
  }
  expect(priceInCentsDuring(PricePhase.REGULAR)).toBe(prices.regularInCents);
});
