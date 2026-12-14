import { expect, test } from 'vitest';
import { BuyButtonPlacement } from '#source/buy-button-placement';

test('a buy button sits on the edge of a card or stands alone', () => {
  expect(Object.values(BuyButtonPlacement)).toEqual(['card-edge', 'standalone']);
});
