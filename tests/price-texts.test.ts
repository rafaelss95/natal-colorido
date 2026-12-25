import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { copy, pricePerPage } from '#source/copy';
import { PricePhase, offerPhases } from '#source/offer-calendar';
import {
  formattedPrice,
  OFFER_PRICE_TEXT,
  phaseGroups,
  phaseTexts,
  REGULAR_PRICE_TEXT,
} from '#source/price-texts';
import { prices } from '#source/prices';

const COMPARE_AT_PRICE_FILE = 'src/components/CompareAtPrice.astro';
const CURRENT_PRICE_PATTERN = /phaseTexts\.price\b/u;
const PRICE_FILE = 'src/components/Price.astro';
const REPOSITORY_ROOT = join(import.meta.dirname, '..');
const STRUCK_TEXT_PATTERN = /<(?:s|strike)[\s>]|line-through/u;
const STYLED_FILE_PATTERN = /\.(?:astro|css)$/u;
const THIRTY_ONE_CENTS = 31;
const FIFTY_PERCENT = 50;
const SIXTY_TWO_CENTS = 62;

test('every shown price comes from the price in cents', () => {
  expect(OFFER_PRICE_TEXT).toBe(formattedPrice(prices.offerInCents));
  expect(REGULAR_PRICE_TEXT).toBe(formattedPrice(prices.regularInCents));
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
  const { offerInCents, regularInCents } = prices;
  expect((offerInCents + offerInCents) / regularInCents).toBeCloseTo(1);
  const priceRise = formattedPrice(regularInCents - offerInCents);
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
  ).toStrictEqual([
    { phases: [PricePhase.LAST_DAY, PricePhase.LAST_DAYS], text: 'soon' },
    { phases: [PricePhase.OFFER], text: 'later' },
  ]);
});

function styledFiles(): ReadonlyArray<string> {
  return execFileSync('git', ['ls-files', 'src'], { cwd: REPOSITORY_ROOT, encoding: 'utf8' })
    .split('\n')
    .filter((path) => STYLED_FILE_PATTERN.test(path));
}

test('only the Price component shows the current price', () => {
  const owners = styledFiles().filter((path) =>
    CURRENT_PRICE_PATTERN.test(readFileSync(join(REPOSITORY_ROOT, path), 'utf8')),
  );
  expect(owners.filter((path) => path !== PRICE_FILE)).toStrictEqual([]);
});

test('only the CompareAtPrice component strikes a price', () => {
  const owners = styledFiles().filter((path) =>
    STRUCK_TEXT_PATTERN.test(readFileSync(join(REPOSITORY_ROOT, path), 'utf8')),
  );
  expect(owners.filter((path) => path !== COMPARE_AT_PRICE_FILE)).toStrictEqual([]);
});
