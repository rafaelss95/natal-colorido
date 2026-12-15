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

test('the drawing keeps its size when the mode changes', async ({ page }) => {
  await page.goto(`${GAME_PATH}#gingerbread-house`);
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  const sheet = page.locator('[data-part="game-sheet"]');
  const numberBox = await sheet.boundingBox();
  const numberSize = [numberBox?.width, numberBox?.height];
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  await modes.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeVisible();
  const freeBox = await sheet.boundingBox();
  expect([freeBox?.width, freeBox?.height]).toEqual(numberSize);
  await modes.getByRole('button', { name: copy.text.gameModeNumber }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeHidden();
  const backBox = await sheet.boundingBox();
  expect([backBox?.width, backBox?.height]).toEqual(numberSize);
});
