import { expect, test } from "vitest";
import { copy, formatCopyText } from "#source/copy.ts";
import { PricePhase, formattedPrice, phaseGroups, phaseTexts } from "#source/price-phase.ts";

const ONE_REAL_TWENTY_FIVE_IN_CENTS = 125;
const ONE_REAL_SIXTY_SIX_IN_CENTS = 166;
const OFFER_PRICE_IN_CENTS = 1497;
const REGULAR_PRICE_IN_CENTS = 1990;

test("the numeric prices match the prices in the copy", () => {
  expect(formattedPrice(OFFER_PRICE_IN_CENTS)).toBe(copy.text.price);
  expect(formattedPrice(REGULAR_PRICE_IN_CENTS)).toBe(copy.text.compareAtPrice);
});

test("the price per page follows the price of each phase", () => {
  expect(phaseTexts.pricePerPage[PricePhase.OFFER]).toBe(
    formatCopyText(copy.text.pricePerPage, {
      price: formattedPrice(ONE_REAL_TWENTY_FIVE_IN_CENTS),
    }),
  );
  expect(phaseTexts.pricePerPage[PricePhase.REGULAR]).toBe(
    formatCopyText(copy.text.pricePerPage, { price: formattedPrice(ONE_REAL_SIXTY_SIX_IN_CENTS) }),
  );
});

test("phases that share a text render it once and a missing text renders nothing", () => {
  expect(
    phaseGroups({
      [PricePhase.LAST_DAY]: "soon",
      [PricePhase.LAST_DAYS]: "soon",
      [PricePhase.OFFER]: "later",
      [PricePhase.REGULAR]: null,
    }),
  ).toEqual([
    { phases: [PricePhase.LAST_DAY, PricePhase.LAST_DAYS], text: "soon" },
    { phases: [PricePhase.OFFER], text: "later" },
  ]);
});
