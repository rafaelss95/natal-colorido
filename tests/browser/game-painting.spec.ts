import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { HOUSE_PATH } from '#tests/browser/game-steps';

const DRAWING_PICTURE_PATTERN = /\/_astro\/(?:lines|map)\..+\.webp$/u;
const RUBI_PATH = GAME_PATH + slug(copy.text.drawingRubi);

test('a drawing that fails to open says so and opens on the next try', async ({ page }) => {
  await page.goto(GAME_PATH);
  await page.route(DRAWING_PICTURE_PATTERN, (route) => route.abort());
  const card = page.getByRole('button', { name: copy.text.drawingGingerbreadHouse });
  await card.click();
  const loadError = page.getByText(copy.text.gameLoadError);
  await expect(loadError).toBeVisible();
  await expect(page).toHaveURL(HOUSE_PATH);
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  await expect(loadError).toBeHidden();
  await page.unroute(DRAWING_PICTURE_PATTERN);
  await card.click();
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  await expect(loadError).toBeHidden();
});

test('a drawing that fails after another one hides the tools of the first', async ({ page }) => {
  await page.goto(RUBI_PATH);
  const zoomIn = page.getByRole('button', { name: copy.text.gameZoomIn });
  await expect(zoomIn).toBeVisible();
  await page.route(DRAWING_PICTURE_PATTERN, (route) => route.abort());
  await page.goto(`${RUBI_PATH}#gingerbread-house`);
  await expect(page.getByText(copy.text.gameLoadError)).toBeVisible();
  await expect(zoomIn).toBeHidden();
});
