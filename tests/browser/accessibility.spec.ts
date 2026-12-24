import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test.use({ reducedMotion: 'reduce' });

test('the first Tab offers a skip link that jumps to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: copy.text.skipLink });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});
