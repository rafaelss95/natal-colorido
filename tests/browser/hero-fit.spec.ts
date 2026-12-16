import { expect, test } from '@playwright/test';
import { copy, paymentSummary } from '#source/copy';
import { ebook } from '#source/ebook';

const LARGE_PHONE_SAFARI_HEIGHT_IN_PIXELS = 771;
const LARGE_PHONE_WIDTH_IN_PIXELS = 440;
const REGULAR_PHONE_SAFARI_HEIGHT_IN_PIXELS = 693;
const REGULAR_PHONE_WIDTH_IN_PIXELS = 393;
const TABLET_WIDTH_IN_PIXELS = 640;
const TALL_PHONE_HEIGHT_IN_PIXELS = 844;
const TALL_PHONE_WIDTH_IN_PIXELS = 390;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the test sets the phone size itself',
);

test('after the cookie choice, a large phone in Safari shows the book, the game, the price, and the buy bar on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({
    height: LARGE_PHONE_SAFARI_HEIGHT_IN_PIXELS,
    width: LARGE_PHONE_WIDTH_IN_PIXELS,
  });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const hero = page.locator('[data-part="hero"]');
  await expect(hero.getByRole('img', { name: copy.text.heroBookImageLabel })).toBeInViewport({
    ratio: 1,
  });
  await expect(hero.getByRole('img', { name: copy.text.heroGameImageLabel })).toBeInViewport({
    ratio: 1,
  });
  await expect(hero.locator('[data-part="hero-price"]')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-part="mobile-bar"]')).toBeInViewport({ ratio: 1 });
});

test('after the cookie choice, a regular phone in Safari shows the book, the game, and the buy bar with the price on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({
    height: REGULAR_PHONE_SAFARI_HEIGHT_IN_PIXELS,
    width: REGULAR_PHONE_WIDTH_IN_PIXELS,
  });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const hero = page.locator('[data-part="hero"]');
  await expect(hero.getByRole('img', { name: copy.text.heroBookImageLabel })).toBeInViewport({
    ratio: 1,
  });
  await expect(hero.getByRole('img', { name: copy.text.heroGameImageLabel })).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator('[data-part="mobile-bar"]')).toBeInViewport({ ratio: 1 });
});

test('after the cookie choice, a tall phone shows both hero buttons and the payment line on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({
    height: TALL_PHONE_HEIGHT_IN_PIXELS,
    width: TALL_PHONE_WIDTH_IN_PIXELS,
  });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const hero = page.locator('[data-part="hero"]');
  await expect(hero.getByRole('link', { name: copy.text.heroSeeDrawings })).toBeInViewport({
    ratio: 1,
  });
  await expect(hero.locator('[data-part="buy-button"]')).toBeInViewport({ ratio: 1 });
  await expect(hero.getByText(paymentSummary(ebook.guaranteeInDays))).toBeInViewport({ ratio: 1 });
});
