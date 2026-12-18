import { expect, test } from 'vitest';
import { copy, pricePerPage } from '#source/copy';
import { PricePhase, offerPhases } from '#source/offer-calendar';
import {
  formattedPrice,
  offerPriceText,
  phaseGroups,
  phaseTexts,
  regularPriceText,
} from '#source/price-texts';
import { prices } from '#source/prices';

const OFFER_PRICE_IN_CENTS = 1497;
const REGULAR_PRICE_IN_CENTS = 2990;
const THIRTY_ONE_CENTS = 31;
const FIFTY_PERCENT = 50;
const SIXTY_TWO_CENTS = 62;

test('every shown price comes from the price in cents', () => {
  expect(offerPriceText).toBe(formattedPrice(prices.offerInCents));
  expect(regularPriceText).toBe(formattedPrice(prices.regularInCents));
  expect(formattedPrice(OFFER_PRICE_IN_CENTS)).toMatch(/^R\$ \d+,\d{2}$/u);
  expect(formattedPrice(REGULAR_PRICE_IN_CENTS)).toMatch(/^R\$ \d+,\d{2}$/u);
});

test('the discount seal rounds the saving to a whole percent', () => {
  expect(prices.discountPercent).toBe(FIFTY_PERCENT);
});

test('the price per page follows the price of each phase', () => {
  expect(phaseTexts.pricePerPage[PricePhase.OFFER]).toBe(
    pricePerPage(formattedPrice(THIRTY_ONE_CENTS)),
  );
  expect(phaseTexts.pricePerPage[PricePhase.REGULAR]).toBe(
    pricePerPage(formattedPrice(SIXTY_TWO_CENTS)),
  );
});

test('the exit offer says that the price doubles only while waiting doubles it', () => {
  expect((OFFER_PRICE_IN_CENTS + OFFER_PRICE_IN_CENTS) / REGULAR_PRICE_IN_CENTS).toBeCloseTo(1);
  expect(prices.offerInCents).toBe(OFFER_PRICE_IN_CENTS);
  expect(prices.regularInCents).toBe(REGULAR_PRICE_IN_CENTS);
  const priceRise = formattedPrice(REGULAR_PRICE_IN_CENTS - OFFER_PRICE_IN_CENTS);
  for (const phase of offerPhases) {
    expect(phaseTexts.exitOfferText[phase]).toContain(priceRise);
  }
  expect(phaseTexts.exitOfferText[PricePhase.REGULAR]).not.toContain(priceRise);
  expect(phaseTexts.exitOfferTitle[PricePhase.REGULAR]).toBe(copy.text.exitOfferTitle);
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
