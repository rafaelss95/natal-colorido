import { expect, test } from '@playwright/test';

const EDGE_TOLERANCE_IN_PIXELS = 1;

test.skip(({ isMobile }) => isMobile, 'on phones the notice stays in the flow above the buy bar');

test('the shop cookie notice floats without shrinking the page', async ({ page }) => {
  await page.goto('/');
  const notice = page.locator('[data-part="cookie-banner"]');
  await expect(notice).toBeVisible();
  await expect(notice).toHaveCSS('position', 'fixed');
  const viewport = page.viewportSize();
  const scrollRoot = await page.locator('[data-part="scroll-root"]').boundingBox();
  const scrollRootBottom = (scrollRoot?.y ?? 0) + (scrollRoot?.height ?? 0);
  expect(Math.abs(scrollRootBottom - (viewport?.height ?? 0))).toBeLessThanOrEqual(
    EDGE_TOLERANCE_IN_PIXELS,
  );
});
