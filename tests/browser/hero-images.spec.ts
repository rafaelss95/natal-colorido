import { expect, test } from '@playwright/test';

const SHARP_DENSITY_NUMBER = 3;
const TABLET_WIDTH_IN_PIXELS = 640;

test.use({ deviceScaleFactor: SHARP_DENSITY_NUMBER });

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the drawing strip only shows on phones',
);

test('the phone hero drawings load sharp enough for a 3x screen', async ({ page }) => {
  await page.goto('/');
  const images = await page.locator('[data-part="hero-strip"] img').all();
  expect(images.length).toBeGreaterThan(0);
  for (const image of images) {
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.complete))
      .toBe(true);
    const [naturalWidth, shownWidth] = await image.evaluate((element: HTMLImageElement) => [
      element.naturalWidth,
      element.clientWidth,
    ]);
    expect(naturalWidth).toBeGreaterThanOrEqual(shownWidth * SHARP_DENSITY_NUMBER);
  }
});
