import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test('the free drawing downloads as a PDF without checkout', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: copy.text.freeSampleButton }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('crispim.pdf');
  expect(await download.failure()).toBeNull();
  await expect(page).toHaveURL('/');
});
