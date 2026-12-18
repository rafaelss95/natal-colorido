import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const screens = [
  { height: 720, name: 'a small laptop', width: 1280 },
  { height: 742, name: 'a laptop window with the bookmarks bar', width: 1252 },
  { height: 760, name: 'a 13-inch laptop', width: 1440 },
  { height: 822, name: 'a 13-inch laptop at 90% zoom', width: 1386 },
  { height: 900, name: 'a 14-inch laptop', width: 1440 },
  { height: 970, name: 'a desktop monitor', width: 1920 },
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, name, width } of screens) {
  test(`the whole book offer fits ${name}`, async ({ page }) => {
    await page.setViewportSize({ height, width });
    await page.goto('/');
    await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
    await page.getByRole('link', { exact: true, name: copy.text.navigationBook }).first().click();
    const offer = page.locator('[data-part="offer"]');
    const title = offer.getByRole('heading', { name: copy.text.ebookTitle });
    const buyButton = offer.locator('[data-part="price-card"] [data-part="buy-button"]').last();
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(buyButton).toBeInViewport({ ratio: 1 });
    await expect(offer.locator('[data-part="offer-label"]')).toBeInViewport({ ratio: 1 });
  });
}
