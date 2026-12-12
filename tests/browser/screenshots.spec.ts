import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { ColorScheme } from '#tests/browser/color-scheme.ts';

const SCREENSHOT_DAY = new Date('2026-12-15T12:00:00-03:00');
const SCREENSHOT_DAY_START = new Date('2026-12-15T11:59:59-03:00');

test('every section keeps its look in the light theme', async ({ page }) => {
  await compareSections(page, ColorScheme.LIGHT);
});

test('every section keeps its look in the dark theme', async ({ page }) => {
  await compareSections(page, ColorScheme.DARK);
});

async function compareSections(page: Page, colorScheme: ColorScheme): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.clock.install({ time: SCREENSHOT_DAY_START });
  await page.clock.pauseAt(SCREENSHOT_DAY);
  await page.goto('/');
  const sections = page.locator('main > section');
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index += 1) {
    await sections.nth(index).scrollIntoViewIfNeeded();
    await waitForPageAssets(page);
    await expect(page).toHaveScreenshot(`${colorScheme}-${String(index + 1)}.png`);
  }
}

async function waitForPageAssets(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.fonts.status === 'loaded' &&
          [...document.images].every((image) => {
            const { bottom, top } = image.getBoundingClientRect();
            const isOnScreen = bottom > 0 && top < window.innerHeight;
            return !isOnScreen || !image.checkVisibility() || image.complete;
          }),
      ),
    )
    .toBe(true);
}
