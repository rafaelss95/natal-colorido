import { expect, test } from 'vitest';
import { campaignOf, CHECKOUT_URL, checkoutLink } from '#source/checkout-link';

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

test('a visit with its own source replaces the site source', () => {
  expect(checkoutLink(`${EXAMPLE_CHECKOUT_URL}?src=old`, '?src=ad1')).toBe(
    'https://checkout.example/winter-book?src=ad1',
  );
  expect(checkoutLink(`${EXAMPLE_CHECKOUT_URL}?src=old`, '?src=')).toBe(
    'https://checkout.example/winter-book?src=site',
  );
});

test('the saved campaign goes along when the page has none', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL, '', 'src=ad1&utm_source=meta')).toBe(
    'https://checkout.example/winter-book?src=ad1&utm_source=meta',
  );
});

test('the code of the store is not read from the visit', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL, '?sck=visit', 'sck=saved')).toBe(
    'https://checkout.example/winter-book?src=site',
  );
});

test('a new campaign replaces the whole saved one', () => {
  expect(campaignOf('?utm_source=newsletter', 'src=ad1&utm_source=meta')).toBe(
    'utm_source=newsletter',
  );
});

test('the saved campaign stays when the page has none, without anything else', () => {
  expect(campaignOf('?page=2', 'fbclid=click&utm_source=meta&other=1')).toBe('utm_source=meta');
  expect(campaignOf('', null)).toBe('');
});

test('an ad click id goes along so the ad platform can credit the sale', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL, '?fbclid=meta-click&gclid=google-click')).toBe(
    'https://checkout.example/winter-book?src=site&fbclid=meta-click&gclid=google-click',
  );
});

test('the checkout link leads to the store checkout when no address is given', () => {
  expect(checkoutLink()).toBe(checkoutLink(CHECKOUT_URL));
});
