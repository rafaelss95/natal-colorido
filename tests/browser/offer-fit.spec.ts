import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { laptopScreens } from '#tests/browser/laptop-screens';

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, name, width } of laptopScreens) {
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
