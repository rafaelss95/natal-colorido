import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { ColorScheme } from '#tests/browser/color-scheme';

const SCREENSHOT_DAY = new Date('2026-12-15T12:00:00-03:00');
const SCREENSHOT_DAY_START = new Date('2026-12-15T11:59:59-03:00');
const SECTION_NAME_PATTERN = /^[a-z]+(?:-[a-z]+)*$/u;

test('every section keeps its look in the light theme', async ({ page }) => {
  await compareSections(page, ColorScheme.LIGHT);
});

test('every section keeps its look in the dark theme', async ({ page }) => {
  await compareSections(page, ColorScheme.DARK);
});

test('the game keeps its look in the light theme', async ({ page }) => {
  await compareGame(page, ColorScheme.LIGHT);
});

test('the game keeps its look in the dark theme', async ({ page }) => {
  await compareGame(page, ColorScheme.DARK);
});

async function compareGame(page: Page, colorScheme: ColorScheme): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.goto(GAME_PATH);
  await waitForPageAssets(page);
  await expect(page).toHaveScreenshot(`game-${colorScheme}-drawings.png`);
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByText(copy.text.gameLoading)).toBeHidden();
  await waitForPageAssets(page);
  await expect(page).toHaveScreenshot(`game-${colorScheme}-drawing.png`);
}

async function compareSections(page: Page, colorScheme: ColorScheme): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.clock.install({ time: SCREENSHOT_DAY_START });
  await page.clock.pauseAt(SCREENSHOT_DAY);
  await page.goto('/');
  const sections = page.locator('main > section');
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index += 1) {
    const section = sections.nth(index);
    const name = String(await section.getAttribute('data-part'));
    expect(name).toMatch(SECTION_NAME_PATTERN);
    await section.scrollIntoViewIfNeeded();
    await waitForPageAssets(page);
    await expect(page).toHaveScreenshot(`${colorScheme}-${name}.png`);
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
