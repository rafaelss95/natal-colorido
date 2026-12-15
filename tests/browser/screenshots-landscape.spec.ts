import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { ColorScheme } from '#tests/browser/color-scheme';
import { waitForPageAssets } from '#tests/browser/screenshot-steps';

test.use({ viewport: { height: 390, width: 844 } });

test.skip(({ isMobile }) => !isMobile, 'only a phone turns on its side');

test('a drawing on a phone on its side keeps its look', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.LIGHT, reducedMotion: 'reduce' });
  await page.goto(GAME_PATH);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByText(copy.text.gameLoading)).toBeHidden();
  await waitForPageAssets(page);
  await expect(page).toHaveScreenshot('game-light-drawing-on-its-side.png');
});
