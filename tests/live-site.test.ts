import { expect, test } from 'vitest';
import { CHECKOUT_URL } from '#source/checkout-link';
import {
  LiveProblemKind,
  checkoutPriceInCents,
  checkoutProblems,
  hasSiteProblem,
  livePages,
  liveProblems,
  pageProblems,
  problemList,
} from '#source/live-site';
import { prices } from '#source/prices';

const FOUND_STATUS_NUMBER = 200;
const MISSING_STATUS_NUMBER = 404;
const OFFER_DAY = new Date('2026-12-18T12:00:00-03:00');
const DAY_AFTER_OFFER = new Date('2026-12-25T00:07:00-03:00');

function checkoutPage(priceInCents: number): string {
  const code = CHECKOUT_URL.split('/').at(-1) ?? '';
  return `x("${code}","Natal Colorido: livro",${String(priceInCents)},"#247ef3")`;
}

test('the price of the checkout page is read in cents', () => {
  const page = checkoutPage(prices.offerInCents);
  expect(checkoutPriceInCents(page)).toBe(prices.offerInCents);
  expect(checkoutPriceInCents('<p>1497</p>')).toBeNull();
});

test('the checkout has to charge what the site shows on that day', () => {
  const offerAnswer = { status: FOUND_STATUS_NUMBER, text: checkoutPage(prices.offerInCents) };
  expect(checkoutProblems(offerAnswer, OFFER_DAY)).toEqual([]);
  expect(checkoutProblems(offerAnswer, DAY_AFTER_OFFER)).toEqual([
    {
      kind: LiveProblemKind.CHECKOUT,
      text: 'The site shows R$ 29,90 and the checkout charges R$ 14,97. Change the price on the checkout platform',
    },
  ]);
  const regularAnswer = { status: FOUND_STATUS_NUMBER, text: checkoutPage(prices.regularInCents) };
  expect(checkoutProblems(regularAnswer, DAY_AFTER_OFFER)).toEqual([]);
});

test('a checkout page that does not answer or hides its price is a problem', () => {
  expect(checkoutProblems({ status: MISSING_STATUS_NUMBER, text: '' }, OFFER_DAY)).toEqual([
    { kind: LiveProblemKind.CHECKOUT, text: 'The checkout page answers 404' },
  ]);
  expect(checkoutProblems({ status: FOUND_STATUS_NUMBER, text: '' }, OFFER_DAY)).toEqual([
    { kind: LiveProblemKind.CHECKOUT, text: 'The price of the checkout page could not be read' },
  ]);
});

test('a page of the site has to answer with what it needs', () => {
  const page = { neededTexts: [CHECKOUT_URL, 'buy-button'], path: '/' };
  const complete = { status: FOUND_STATUS_NUMBER, text: `buy-button ${CHECKOUT_URL}` };
  expect(pageProblems(page, complete)).toEqual([]);
  expect(pageProblems(page, { status: FOUND_STATUS_NUMBER, text: CHECKOUT_URL })).toEqual([
    { kind: LiveProblemKind.SITE, text: '/ does not contain buy-button' },
  ]);
  expect(pageProblems(page, { status: MISSING_STATUS_NUMBER, text: '' })).toEqual([
    { kind: LiveProblemKind.SITE, text: '/ answers 404' },
  ]);
  expect(livePages.map(({ path }) => path)).toContain('/');
});

test('the watch opens every page and the checkout, and lists what is wrong', async () => {
  const addresses: string[] = [];
  const problems = await liveProblems(
    (address) => {
      addresses.push(address);
      return Promise.resolve({ status: MISSING_STATUS_NUMBER, text: '' });
    },
    'https://store.example',
    OFFER_DAY,
  );
  expect(addresses).toContain('https://store.example/privacidade/');
  expect(addresses).toContain(CHECKOUT_URL);
  expect(problems).toHaveLength(livePages.length + 1);
  expect(problemList(problems)).toContain('- / answers 404\n- The checkout page answers 404');
});

test('a wrong checkout is not a broken site', () => {
  const checkoutProblem = { kind: LiveProblemKind.CHECKOUT, text: 'The checkout page answers 404' };
  expect(hasSiteProblem([checkoutProblem])).toBe(false);
  expect(
    hasSiteProblem([checkoutProblem, { kind: LiveProblemKind.SITE, text: '/ answers 404' }]),
  ).toBe(true);
});
