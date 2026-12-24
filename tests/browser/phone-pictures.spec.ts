import { expect, test } from '@playwright/test';
import { gotoAndSettle } from '#tests/browser/network-steps';

const PHONE_PICTURE_COUNT = 2;

test('the book and the game of the phone copy load only where they show', async ({ page }) => {
  const imagePaths: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'image') {
      imagePaths.push(request.url());
    }
  });
  await gotoAndSettle(page, '/');
  const products = page.locator('[data-part="hero-products"]');
  const isShown = await products.isVisible();
  const pictures = products.locator('picture');
  await expect(pictures).toHaveCount(PHONE_PICTURE_COUNT);
  for (const picture of await pictures.all()) {
    const image = picture.locator('img');
    const sources = await picture.innerHTML();
    await expect(image).toHaveAttribute('fetchpriority', 'high');
    await expect(image).toHaveAttribute('loading', 'eager');
    const requested = imagePaths.filter(
      (url) => url.startsWith('http') && sources.includes(new URL(url).pathname),
    );
    expect(requested).toHaveLength(isShown ? 1 : 0);
  }
});
