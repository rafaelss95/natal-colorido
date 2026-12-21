import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { requiredBox } from '#tests/browser/required-box';

const MINIMUM_SWATCH_SHARE_RATIO = 0.9;
const workshopPath = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => !isMobile, 'wide screens keep the colors beside the drawing');

test('the colors get the whole bar below the tools', async ({ page }) => {
  await page.goto(workshopPath);
  await expect(page.getByRole('heading', { name: copy.text.drawingWorkshop })).toBeVisible();
  const palette = await requiredBox(page.locator('[data-part="game-palette"]'), 'palette');
  const swatches = await requiredBox(
    page.locator('[data-part="game-number-swatches"]'),
    'swatches',
  );
  const peek = await requiredBox(page.getByRole('button', { name: copy.text.gamePeek }), 'peek');
  expect(peek.y + peek.height).toBeLessThanOrEqual(palette.y);
  expect(swatches.width).toBeGreaterThanOrEqual(palette.width * MINIMUM_SWATCH_SHARE_RATIO);
});

test('a short phone shows the drawing name under the drawing', async ({ page }) => {
  await page.setViewportSize({ height: 729, width: 395 });
  await page.goto(workshopPath);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const title = page.getByRole('heading', { name: copy.text.drawingWorkshop });
  await expect(title).toBeInViewport({ ratio: 1 });
  const sheet = await requiredBox(page.locator('[data-part="game-sheet"]'), 'sheet');
  const titleBox = await requiredBox(title, 'title');
  expect(titleBox.y).toBeGreaterThanOrEqual(sheet.y + sheet.height - 1);
});
