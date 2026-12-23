import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { overlaps } from '#tests/browser/boxes';

const WORKSHOP_PATH = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce' });

test('the toolbar and the title never cover the drawing', async ({ page }) => {
  await page.goto(WORKSHOP_PATH);
  const title = page.getByRole('heading', { name: copy.text.drawingWorkshop });
  await expect(title).toBeVisible();
  const sheet = await page.locator('[data-part="game-sheet"]').boundingBox();
  const toolbar = await page.locator('[data-part="game-toolbar"]').boundingBox();
  expect(overlaps(sheet, toolbar)).toBe(false);
  expect(overlaps(sheet, await title.boundingBox())).toBe(false);
});
