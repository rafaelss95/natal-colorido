import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { GAME_PATH } from '#source/game-library.ts';

test.use({ reducedMotion: 'reduce' });

test.skip(
  ({ isMobile }) => isMobile,
  'the color panel sits beside the drawing only on wide screens',
);

test('the color panel collapses to the swatches and stays that way', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  const swatchName = page.locator('[data-part="game-swatch-name"]').first();
  await expect(swatchName).toBeVisible();
  await page.getByRole('button', { name: copy.text.gamePanelCollapse }).click();
  await expect(swatchName).toBeHidden();
  await page.reload();
  const expandButton = page.getByRole('button', { name: copy.text.gamePanelExpand });
  await expect(expandButton).toHaveAttribute('aria-expanded', 'false');
  await expandButton.click();
  await expect(swatchName).toBeVisible();
});
