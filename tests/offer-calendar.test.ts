import { expect, test } from 'vitest';
import { PricePhase, offerLastDayText, pricePhaseOn } from '#source/offer-calendar';

test('the price phase follows the calendar in Brazil', () => {
  expect(pricePhaseOn(new Date('2026-12-11T12:00:00-03:00'))).toBe(PricePhase.OFFER);
  expect(pricePhaseOn(new Date('2026-12-21T00:30:00-03:00'))).toBe(PricePhase.LAST_DAYS);
  expect(pricePhaseOn(new Date('2026-12-24T23:59:00-03:00'))).toBe(PricePhase.LAST_DAY);
  expect(pricePhaseOn(new Date('2026-12-25T00:00:00-03:00'))).toBe(PricePhase.REGULAR);
  expect(pricePhaseOn(new Date('2027-01-10T12:00:00-03:00'))).toBe(PricePhase.REGULAR);
});

test('the offer ends on Christmas Eve of the current season', () => {
  expect(offerLastDayText(new Date('2026-12-12T12:00:00Z'))).toBe('2026-12-24');
});
