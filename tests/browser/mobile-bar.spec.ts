import { expect, test } from '@playwright/test';

const TABLET_WIDTH_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the buy bar only shows on phones',
);

test('the phone buy bar waits until the hero buy button leaves the screen', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('[data-part="mobile-bar"]');
  await expect(page.locator('[data-part="hero"] [data-part="buy-button"]')).toBeInViewport();
  await expect(bar).toBeHidden();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await page.locator('[data-part="hero"] [data-part="buy-button"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
});
