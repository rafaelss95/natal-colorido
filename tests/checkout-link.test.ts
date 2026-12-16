import { expect, test } from 'vitest';
import { CHECKOUT_URL, checkoutLink } from '#source/checkout-link';

const EXAMPLE_CHECKOUT_URL = 'https://checkout.example/winter-book';

test('every checkout link says the buyer came from the site', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL)).toBe('https://checkout.example/winter-book?src=site');
});

test('the campaign of the visit goes along to the checkout', () => {
  expect(
    checkoutLink(
      EXAMPLE_CHECKOUT_URL,
      '?utm_source=newsletter&utm_campaign=winter&utm_medium=&page=2',
    ),
  ).toBe('https://checkout.example/winter-book?src=site&utm_campaign=winter&utm_source=newsletter');
});

test('the site source cannot be replaced by the visit', () => {
  expect(checkoutLink(`${EXAMPLE_CHECKOUT_URL}?src=old`, '?src=forum')).toBe(
    'https://checkout.example/winter-book?src=site',
  );
});

test('an ad click id goes along so the ad platform can credit the sale', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL, '?fbclid=meta-click&gclid=google-click')).toBe(
    'https://checkout.example/winter-book?src=site&fbclid=meta-click&gclid=google-click',
  );
});

test('the checkout link leads to the store checkout when no address is given', () => {
  expect(checkoutLink()).toBe(checkoutLink(CHECKOUT_URL));
});
