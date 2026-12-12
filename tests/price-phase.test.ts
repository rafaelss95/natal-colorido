import { expect, test } from 'vitest';
import { copy, formatCopyText } from '#source/copy.ts';
import {
  PricePhase,
  discountPercentNumber,
  formattedPrice,
  offerLastDayText,
  phaseGroups,
  phaseTexts,
  pricePhaseOn,
} from '#source/price-phase.ts';

const OFFER_PRICE_IN_CENTS = 1497;
const REGULAR_PRICE_IN_CENTS = 1990;
const THIRTY_ONE_CENTS = 31;
const TWENTY_FIVE_PERCENT = 25;
const FORTY_ONE_CENTS = 41;

test('the numeric prices match the prices in the copy', () => {
  expect(formattedPrice(OFFER_PRICE_IN_CENTS)).toBe(copy.text.price);
  expect(formattedPrice(REGULAR_PRICE_IN_CENTS)).toBe(copy.text.compareAtPrice);
});

test('the discount seal rounds the saving to a whole percent', () => {
  expect(discountPercentNumber).toBe(TWENTY_FIVE_PERCENT);
});

test('the price per page follows the price of each phase', () => {
  expect(phaseTexts.pricePerPage[PricePhase.OFFER]).toBe(
    formatCopyText(copy.text.pricePerPage, { price: formattedPrice(THIRTY_ONE_CENTS) }),
  );
  expect(phaseTexts.pricePerPage[PricePhase.REGULAR]).toBe(
    formatCopyText(copy.text.pricePerPage, { price: formattedPrice(FORTY_ONE_CENTS) }),
  );
});

test('phases that share a text render it once and a missing text renders nothing', () => {
  expect(
    phaseGroups({
      [PricePhase.LAST_DAY]: 'soon',
      [PricePhase.LAST_DAYS]: 'soon',
      [PricePhase.OFFER]: 'later',
      [PricePhase.REGULAR]: null,
    }),
  ).toEqual([
    { phases: [PricePhase.LAST_DAY, PricePhase.LAST_DAYS], text: 'soon' },
    { phases: [PricePhase.OFFER], text: 'later' },
  ]);
});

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
