import { expect, test } from '@playwright/test';
import { copy, paymentSummary } from '#source/copy';
import { ebook } from '#source/ebook';

const TABLET_WIDTH_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the test sets the phone size itself',
);

test('after the cookie choice, a large phone in Safari shows the book, the game, the price, and the buy bar on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({ height: 771, width: 440 });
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
  await page.setViewportSize({ height: 693, width: 393 });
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
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const hero = page.locator('[data-part="hero"]');
  await expect(hero.getByRole('link', { name: copy.text.heroSeeDrawings })).toBeInViewport({
    ratio: 1,
  });
  await expect(hero.locator('[data-part="buy-button"]')).toBeInViewport({ ratio: 1 });
  await expect(hero.getByText(paymentSummary(ebook.guaranteeInDays))).toBeInViewport({ ratio: 1 });
});
