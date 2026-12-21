import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { GAME_PATH } from '#source/game-drawings';
import { pageName } from '#tests/browser/page-names';

for (const path of ['/', GAME_PATH]) {
  test(`an iPhone finds the icon of the saved ${pageName(path)}`, async ({ page }) => {
    await page.goto(path);
    const address = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
    const response = await page.request.get(address ?? '');
    expect(response.headers()['content-type']).toBe('image/png');
    const { hasAlpha, height, width } = await sharp(await response.body()).metadata();
    expect({ hasAlpha, height, width }).toEqual({ hasAlpha: false, height: 180, width: 180 });
  });
}
