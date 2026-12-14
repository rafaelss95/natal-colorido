import { expect, test } from 'vitest';
import { CHECKOUT_URL, checkoutLink } from '#source/checkout-link';

const checkoutUrl = 'https://checkout.example/winter-book';

test('every checkout link says the buyer came from the site', () => {
  expect(checkoutLink(checkoutUrl, '')).toBe('https://checkout.example/winter-book?src=site');
});

test('the campaign of the visit goes along to the checkout', () => {
  expect(
    checkoutLink(checkoutUrl, '?utm_source=newsletter&utm_campaign=winter&utm_medium=&page=2'),
  ).toBe('https://checkout.example/winter-book?src=site&utm_campaign=winter&utm_source=newsletter');
});

test('the site source cannot be replaced by the visit', () => {
  expect(checkoutLink(`${checkoutUrl}?src=old`, '?src=forum')).toBe(
    'https://checkout.example/winter-book?src=site',
  );
});

test('an ad click id goes along so the ad platform can credit the sale', () => {
  expect(checkoutLink(checkoutUrl, '?fbclid=meta-click&gclid=google-click')).toBe(
    'https://checkout.example/winter-book?src=site&fbclid=meta-click&gclid=google-click',
  );
});

test('the buy buttons lead to Kiwify with only the site source before a visit', () => {
  const href = checkoutLink(CHECKOUT_URL, '');
  expect(href.startsWith('https://pay.kiwify.com.br/')).toBe(true);
  expect(href).toBe(`${CHECKOUT_URL}?src=site`);
});
