import { expect, test } from '@playwright/test';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

const TABLET_WIDTH_IN_PIXELS = 640;
const storeBuilds = [
  { address: '/', label: 'without the ad pixel' },
  { address: `${pixelPreviewAddress}/`, label: 'with the ad pixel' },
] as const;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the notice floats beside the page on wider screens',
);

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
});

for (const { address, label } of storeBuilds) {
  test(`the phone cookie notice leaves the price and a buy button on the first screen ${label}`, async ({
    page,
  }) => {
    await page.goto(address);
    const notice = page.locator('[data-part="cookie-banner"]');
    await expect(notice).toBeVisible();
    const price = page.locator('[data-part="hero-price"]');
    const heroBuyButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
    const barBuyButton = page.locator('[data-part="mobile-bar"] [data-part="buy-button"]');
    await expect
      .poll(async () => {
        const [noticeBox, priceBox, heroBox, barBox] = await Promise.all([
          notice.boundingBox(),
          price.boundingBox(),
          heroBuyButton.boundingBox(),
          barBuyButton.boundingBox(),
        ]);
        if (noticeBox == null || priceBox == null) {
          return false;
        }
        const isHeroButtonAbove = heroBox != null && heroBox.y + heroBox.height <= noticeBox.y;
        const isBarButtonBelow = barBox != null && barBox.y >= noticeBox.y + noticeBox.height;
        return (
          priceBox.y + priceBox.height <= noticeBox.y && (isHeroButtonAbove || isBarButtonBelow)
        );
      })
      .toBe(true);
  });
}

test('the phone cookie notice casts no shadow over the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toHaveCSS('filter', 'none');
});
