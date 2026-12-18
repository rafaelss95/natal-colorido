import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test.use({ reducedMotion: 'reduce' });

test('with less motion, color pages load only when the color mode is chosen', async ({ page }) => {
  await page.goto('/');
  const firstPage = page.locator('[data-part="sample-card"] img').first();
  await firstPage.scrollIntoViewIfNeeded();
  await expect
    .poll(() => firstPage.evaluate((image: HTMLImageElement) => image.complete))
    .toBe(true);
  const firstColorPage = page.locator('[data-part="drawing-color"] img').first();
  expect(await firstColorPage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(0);
  const colorTab = page.getByRole('tab', { name: copy.text.previewColorTab });
  await colorTab.click();
  await expect(colorTab).toHaveAttribute('aria-selected', 'true');
  await expect
    .poll(() => firstColorPage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
});
