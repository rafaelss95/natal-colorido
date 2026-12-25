import { expect, test } from 'vitest';
import { CHECKOUT_URL } from '#source/checkout-link';
import { checkoutProblems } from '#source/checkout-price';
import { prices } from '#source/prices';

const DAY_AFTER_OFFER = new Date('2026-12-25T00:07:00-03:00');
const FOUND_STATUS_NUMBER = 200;
const OFFER_DAY = new Date('2026-12-18T12:00:00-03:00');

function checkoutPage(priceInCents: number): string {
  const code = CHECKOUT_URL.split('/').at(-1) ?? '';
  return `x("${code}","Natal Colorido: livro",${String(priceInCents)},"#247ef3")`;
}

test('the checkout has to charge what the site shows on that day', () => {
  const offerAnswer = { status: FOUND_STATUS_NUMBER, text: checkoutPage(prices.offerInCents) };
  expect(checkoutProblems(offerAnswer, OFFER_DAY)).toStrictEqual([]);
  expect(checkoutProblems(offerAnswer, DAY_AFTER_OFFER)).toStrictEqual([
    'The site shows R$ 29,90 and the checkout charges R$ 14,97. Change the price on the checkout platform',
  ]);
  const regularAnswer = { status: FOUND_STATUS_NUMBER, text: checkoutPage(prices.regularInCents) };
  expect(checkoutProblems(regularAnswer, DAY_AFTER_OFFER)).toStrictEqual([]);
});

test('a checkout page that does not answer or hides its price is a problem', () => {
  expect(checkoutProblems({ status: 404, text: '' }, OFFER_DAY)).toStrictEqual([
    'The checkout page answers 404',
  ]);
  expect(
    checkoutProblems({ status: FOUND_STATUS_NUMBER, text: '<p>1497</p>' }, OFFER_DAY),
  ).toStrictEqual(['The price of the checkout page could not be read']);
});
