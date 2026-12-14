import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { GAME_PATH } from '#source/game-drawings';

const SCROLL_DISTANCE_IN_PIXELS = 100_000;
const PIXEL_TOLERANCE_IN_PIXELS = 1;
const TRACK_INSET_IN_PIXELS = 3;

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => !isMobile, 'a mouse screen keeps the scrollbar of the browser');

test('the store scrollbar stops above the footer', async ({ page }) => {
  await page.goto('/');
  await scrollToFooter(page);
});

test('the game scrollbar stops above the footer', async ({ page }) => {
  await page.goto(GAME_PATH);
  await scrollToFooter(page);
});

async function scrollToFooter(page: Page): Promise<void> {
  await page.getByRole('heading', { level: 1 }).hover();
  await page.mouse.wheel(0, SCROLL_DISTANCE_IN_PIXELS);
  const footer = page.locator('[data-part="site-footer"]');
  await expect(footer).toBeInViewport();
  const thumb = page.locator('[data-part="page-scroll-thumb"]');
  await expect(thumb).toHaveCSS('opacity', '1');
  await expect
    .poll(async () => {
      const thumbBox = await thumb.boundingBox();
      const footerBox = await footer.boundingBox();
      const gap = (footerBox?.y ?? 0) - (thumbBox?.y ?? 0) - (thumbBox?.height ?? 0);
      return Math.abs(gap - TRACK_INSET_IN_PIXELS);
    })
    .toBeLessThanOrEqual(PIXEL_TOLERANCE_IN_PIXELS);
}
