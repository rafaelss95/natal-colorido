import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

const EDGE_TOLERANCE_IN_PIXELS = 1;
const TABLET_WIDTH_IN_PIXELS = 640;
const phoneScreens = [
  { height: 640, width: 360 },
  { height: 844, width: 390 },
] as const;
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
    const bar = page.locator('[data-part="mobile-bar"]');
    await expect
      .poll(async () => {
        const [noticeBox, priceBox, heroBox, barBox] = await Promise.all([
          notice.boundingBox(),
          price.boundingBox(),
          heroBuyButton.boundingBox(),
          bar.boundingBox(),
        ]);
        if (noticeBox == null) {
          return false;
        }
        const isHeroAbove =
          priceBox != null &&
          heroBox != null &&
          priceBox.y + priceBox.height <= noticeBox.y &&
          heroBox.y + heroBox.height <= noticeBox.y;
        const isBarBelow = barBox != null && barBox.y >= noticeBox.y + noticeBox.height;
        return isHeroAbove || isBarBelow;
      })
      .toBe(true);
  });
}

for (const { address, label } of storeBuilds) {
  for (const { height, width } of phoneScreens) {
    test(`the open cookie notice leaves the price, the deadline, and the hero buttons clear at ${String(width)} by ${String(height)} ${label}`, async ({
      page,
    }) => {
      await page.setViewportSize({ height, width });
      await page.goto(address);
      const notice = page.locator('[data-part="cookie-banner"]');
      const targets = [
        page.locator('[data-part="hero-price"]'),
        page.locator('[data-part="hero"]').getByRole('link', { name: copy.text.heroSeeDrawings }),
        page.locator('[data-part="hero"] [data-part="buy-button"]'),
      ];
      await expect(notice).toBeVisible();
      await expect
        .poll(async () => {
          const noticeBox = await notice.boundingBox();
          if (noticeBox == null) {
            return false;
          }
          for (const target of targets) {
            const box = await target.boundingBox();
            if (box == null) {
              return false;
            }
            const bottom = box.y + box.height;
            const viewportHeight = page.viewportSize()?.height ?? 0;
            const isInView = box.y >= 0 && bottom <= viewportHeight;
            const isAboveNotice = bottom <= noticeBox.y + EDGE_TOLERANCE_IN_PIXELS;
            if (!isInView || !isAboveNotice) {
              return false;
            }
          }
          return true;
        })
        .toBe(true);
    });
  }
}

test('the phone cookie notice casts no shadow over the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toHaveCSS('filter', 'none');
});
