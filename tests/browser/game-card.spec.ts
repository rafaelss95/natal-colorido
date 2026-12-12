import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { GAME_PATH } from '#source/game-library.ts';

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => isMobile, 'the drawing sits in a card only on wide screens');

test('the colors sit beside the drawing and the tools above it', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  const sheet = await page.locator('[data-part="game-sheet"]').boundingBox();
  const swatch = await page.locator('[data-part="game-swatch"]').first().boundingBox();
  const peek = await page.getByRole('button', { name: copy.text.gamePeek }).boundingBox();
  expect(sheet).not.toBeNull();
  expect(swatch?.x ?? 0).toBeLessThan(sheet?.x ?? 0);
  expect((peek?.y ?? 0) + (peek?.height ?? 0)).toBeLessThan(sheet?.y ?? 0);
});
