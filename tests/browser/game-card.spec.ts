import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { requiredBox } from '#tests/browser/required-box';

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => isMobile, 'the drawing sits in a card only on wide screens');

test('the colors sit beside the drawing and the tools above it', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  const sheet = await requiredBox(page.locator('[data-part="game-sheet"]'), 'sheet');
  const swatch = await requiredBox(page.locator('[data-part="game-swatch"]').first(), 'swatch');
  const peek = await requiredBox(page.getByRole('button', { name: copy.text.gamePeek }), 'peek');
  expect(sheet).not.toBeNull();
  expect(swatch.x).toBeLessThan(sheet.x);
  expect(peek.y + peek.height).toBeLessThan(sheet.y);
});

test('the drawing keeps its size when the mode changes', async ({ page }) => {
  await page.goto(`${GAME_PATH}#gingerbread-house`);
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  const sheet = page.locator('[data-part="game-sheet"]');
  const numberBox = await requiredBox(sheet, 'number');
  const numberSize = [numberBox.width, numberBox.height];
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  await modes.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeVisible();
  const freeBox = await requiredBox(sheet, 'free');
  expect([freeBox.width, freeBox.height]).toEqual(numberSize);
  await modes.getByRole('button', { name: copy.text.gameModeNumber }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeHidden();
  const backBox = await requiredBox(sheet, 'back');
  expect([backBox.width, backBox.height]).toEqual(numberSize);
});
