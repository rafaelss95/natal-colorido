import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const HOUSE_PATH = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);

test.use({ javaScriptEnabled: false });

test('a drawing page arrives loading the drawing, not showing the list', async ({ page }) => {
  await page.goto(HOUSE_PATH);
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeHidden();
  await expect(page.getByRole('button', { name: copy.text.gameBackLabel })).toBeVisible();
  await expect(page.getByText(copy.text.gameLoading)).toBeVisible();
});

test('the game home arrives with the list and no drawing', async ({ page }) => {
  await page.goto(GAME_PATH);
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeVisible();
  await expect(page.getByText(copy.text.gameLoading)).toBeHidden();
});

test('the chosen level is filled before any script places the pill', async ({ page }) => {
  await page.goto(GAME_PATH);
  const filter = page.getByRole('group', { name: copy.text.gameFiltersLabel });
  const chosen = filter.getByRole('button', { pressed: true });
  await expect(chosen).toHaveCount(1);
  await expect(chosen).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(filter.getByRole('button', { pressed: false }).first()).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  );
});

test('the game list arrives loading so the script can sort it before it shows', async ({
  page,
}) => {
  await page.goto(GAME_PATH);
  await expect(page.getByText(copy.text.gameListLoading)).toBeVisible();
  const items = await page.locator('[data-part="game-item"]').all();
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) {
    await expect(item).toBeHidden();
  }
});
