import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

const HIGHEST_NOTICE_IN_PIXELS = 64;
const TABLET_WIDTH_IN_PIXELS = 640;
const phoneScreens = [
  { height: 640, width: 360 },
  { height: 664, width: 390 },
  { height: 740, width: 430 },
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

async function heightOf(notice: Locator): Promise<number> {
  const box = await notice.boundingBox();
  if (box == null) {
    throw new Error('Missing the cookie notice');
  }
  return box.height;
}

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

test('the phone cookie notice casts no shadow over the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toHaveCSS('filter', 'none');
});

for (const { height, width } of phoneScreens) {
  test(`the phone cookie notice stays low at ${String(width)} pixels, so it covers less of the book`, async ({
    page,
  }) => {
    await page.setViewportSize({ height, width });
    await page.goto(`${pixelPreviewAddress}/`);
    const notice = page.locator('[data-part="cookie-banner"]');
    await expect.poll(() => heightOf(notice)).toBeLessThanOrEqual(HIGHEST_NOTICE_IN_PIXELS);
  });
}

const enlargements = [
  { label: 'the whole page enlarged', selector: 'html', size: '200%' },
  { label: 'only the letters enlarged', selector: '[data-part^="cookie-"]', size: '1.875rem' },
] as const;

for (const { label, selector, size } of enlargements) {
  test(`the phone cookie notice fits the label of each button with ${label}`, async ({ page }) => {
    await page.setViewportSize({ height: 640, width: 360 });
    await page.addInitScript((rule) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(rule);
      document.adoptedStyleSheets = [sheet];
    }, `${selector} { font-size: ${size} !important; }`);
    await page.goto('/');
    for (const name of [copy.text.cookieAcceptLabel, copy.text.cookieRefuseLabel]) {
      const button = page.getByRole('button', { name });
      await expect(button).toBeInViewport({ ratio: 1 });
      const hasRoom = await button.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      );
      expect(hasRoom, name).toBe(true);
    }
  });
}
