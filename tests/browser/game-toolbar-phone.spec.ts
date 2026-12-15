import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const MINIMUM_SHEET_SHARE_RATIO = 0.8;
const MINIMUM_SWATCH_SHARE_RATIO = 0.9;
const workshopPath = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => !isMobile, 'wide screens keep the colors beside the drawing');

test('the colors get the whole bar below the tools', async ({ page }) => {
  await page.goto(workshopPath);
  await expect(page.getByRole('heading', { name: copy.text.drawingWorkshop })).toBeVisible();
  const palette = await page.locator('[data-part="game-palette"]').boundingBox();
  const swatches = await page.locator('[data-part="game-number-swatches"]').boundingBox();
  const peek = await page.getByRole('button', { name: copy.text.gamePeek }).boundingBox();
  expect((peek?.y ?? 0) + (peek?.height ?? 0)).toBeLessThanOrEqual(palette?.y ?? 0);
  expect(swatches?.width ?? 0).toBeGreaterThanOrEqual(
    (palette?.width ?? 0) * MINIMUM_SWATCH_SHARE_RATIO,
  );
});

test('a short phone gives the drawing most of the width', async ({ page }) => {
  await page.setViewportSize({ height: 729, width: 395 });
  await page.goto(workshopPath);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const sheet = page.locator('[data-part="game-sheet"]');
  await expect
    .poll(() => sheet.evaluate((element) => element.getBoundingClientRect().width))
    .toBeGreaterThanOrEqual((page.viewportSize()?.width ?? 0) * MINIMUM_SHEET_SHARE_RATIO);
});
