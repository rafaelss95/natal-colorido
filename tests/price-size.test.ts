import { expect, test } from 'vitest';
import { PriceSize } from '#source/price-size.ts';

const PRICE_VARIANT_COUNT = 4;

test('a price has one size for each place it appears', () => {
  expect(Object.values(PriceSize)).toHaveLength(PRICE_VARIANT_COUNT);
});
