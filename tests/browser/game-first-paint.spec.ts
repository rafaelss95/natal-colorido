import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const housePath = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);

test.use({ javaScriptEnabled: false });

test('a drawing page arrives with the drawing open and loading, not the list', async ({ page }) => {
  await page.goto(housePath);
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeHidden();
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  await expect(page.getByText(copy.text.gameLoading)).toBeVisible();
});

test('the game home arrives with the list and no drawing', async ({ page }) => {
  await page.goto(GAME_PATH);
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeVisible();
  await expect(page.getByText(copy.text.gameLoading)).toBeHidden();
});
