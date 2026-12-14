import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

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

test('the drawing card keeps its size when the mode changes', async ({ page }) => {
  await page.goto(`${GAME_PATH}#gingerbread-house`);
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  const sheet = page.locator('[data-part="game-sheet"]');
  const panel = page.locator('[data-part="game-panel"]');
  const numberSizes = [await sheet.boundingBox(), await panel.boundingBox()];
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  await modes.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeVisible();
  expect([await sheet.boundingBox(), await panel.boundingBox()]).toEqual(numberSizes);
  await modes.getByRole('button', { name: copy.text.gameModeNumber }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeHidden();
  expect([await sheet.boundingBox(), await panel.boundingBox()]).toEqual(numberSizes);
});
