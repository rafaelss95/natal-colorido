import { expect, test } from 'vitest';
import { BuyButtonEffect } from '#source/buy-button-effect';

test('a buy button may shine', () => {
  expect(Object.values(BuyButtonEffect)).toEqual(['none', 'shine']);
});
