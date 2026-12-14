import { expect, test } from 'vitest';
import { BuyButtonElement } from '#source/buy-button-element';

test('a buy button is a link or only its face inside another link', () => {
  expect(Object.values(BuyButtonElement)).toEqual(['face', 'link']);
});
