import { expect, test } from 'vitest';
import { CHECKOUT_URL, checkoutLink, mergedVisitSearch } from '#source/checkout-link';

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

test('the site source stays when the visit has none', () => {
  expect(checkoutLink(`${EXAMPLE_CHECKOUT_URL}?src=old`)).toBe(
    'https://checkout.example/winter-book?src=site',
  );
});

test('a visit source replaces the site source and a checkout code goes along', () => {
  expect(
    checkoutLink(
      EXAMPLE_CHECKOUT_URL,
      '?utm_source=meta&utm_medium=adset&utm_campaign=camp&utm_content=ad1&utm_term=holiday&src=ad1&sck=code',
    ),
  ).toBe(
    'https://checkout.example/winter-book?src=ad1&sck=code&utm_campaign=camp&utm_content=ad1&utm_medium=adset&utm_source=meta&utm_term=holiday',
  );
});

test('a later page keeps saved parameters and a new value replaces its saved one', () => {
  expect(mergedVisitSearch(null, '')).toBe('');
  expect(mergedVisitSearch('not a search', '?page=2')).toBe('');
  expect(
    mergedVisitSearch(
      'utm_source=newsletter&utm_campaign=winter&src=old',
      '?utm_source=meta&utm_medium=adset&utm_campaign=camp&utm_content=ad1&src=ad1',
    ),
  ).toBe('src=ad1&utm_campaign=camp&utm_content=ad1&utm_medium=adset&utm_source=meta');
  expect(mergedVisitSearch('utm_source=meta&src=ad1', '')).toBe('src=ad1&utm_source=meta');
});

test('an ad click id goes along so the ad platform can credit the sale', () => {
  expect(checkoutLink(EXAMPLE_CHECKOUT_URL, '?fbclid=meta-click&gclid=google-click')).toBe(
    'https://checkout.example/winter-book?src=site&fbclid=meta-click&gclid=google-click',
  );
});

test('the checkout link leads to the store checkout when no address is given', () => {
  expect(checkoutLink()).toBe(checkoutLink(CHECKOUT_URL));
});
