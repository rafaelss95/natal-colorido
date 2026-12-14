import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const housePath = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);

test.use({ reducedMotion: 'reduce' });

test.skip(
  ({ isMobile }) => isMobile,
  'the tools show their names in a tooltip only on wide screens',
);

test('the Espiar tooltip follows each click and keeps its place', async ({ page }) => {
  await page.goto(housePath);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
  const peek = page.getByRole('button', { name: copy.text.gamePeek });
  const tooltip = page.locator('[data-part="game-swatch-tooltip"]');
  await peek.hover();
  await expect(tooltip).toHaveText(copy.text.gamePeek);
  const firstBox = await tooltip.boundingBox();
  const labels = [copy.text.gamePeekBack, copy.text.gamePeek] as const;
  for (const label of labels) {
    await page.mouse.down();
    await page.mouse.up();
    await expect(tooltip).toHaveText(label);
    const box = await tooltip.boundingBox();
    expect(box?.y).toBe(firstBox?.y);
  }
});
