import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test.use({ javaScriptEnabled: false });

test('without JavaScript the store hides every uninitialized countdown', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(copy.text.countdownLabel).filter({ visible: true })).toHaveCount(0);
});
