import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { overlaps } from '#tests/browser/boxes';
import { WORKSHOP_PATH } from '#tests/browser/game-steps';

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
