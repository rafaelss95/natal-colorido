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
  test(`the phone cookie notice leaves the price and the hero buy button on the first screen ${label}`, async ({
    page,
  }) => {
    await page.goto(address);
    const notice = page.locator('[data-part="cookie-banner"]');
    await expect(notice).toBeVisible();
    const parts = [
      page.locator('[data-part="hero-price"]'),
      page.locator('[data-part="hero"] [data-part="buy-button"]'),
    ];
    await expect
      .poll(async () => {
        const noticeBox = await notice.boundingBox();
        const partBoxes = await Promise.all(parts.map((part) => part.boundingBox()));
        return (
          noticeBox != null &&
          partBoxes.every((box) => box != null && box.y + box.height <= noticeBox.y)
        );
      })
      .toBe(true);
  });
}

test('the phone cookie notice casts no shadow over the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toHaveCSS('filter', 'none');
});
