import { expect, test } from '@playwright/test';

test('the scripts of the store wait for what the first screen shows', async ({ page }) => {
  await page.goto('/');
  const scripts = page.locator('script[type="module"][src]');
  await expect(scripts).not.toHaveCount(0);
  for (const script of await scripts.all()) {
    await expect(script).toHaveAttribute('fetchpriority', 'low');
  }
});
