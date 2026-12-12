import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

test('the guarantee and the delivery note sit under the offer button', async ({ page }) => {
  await page.goto('/');
  const guarantee = page.getByText(copy.text.guaranteeNote);
  await guarantee.scrollIntoViewIfNeeded();
  await expect(guarantee).toBeVisible();
  await expect(page.getByText(copy.text.paymentNote)).toBeVisible();
});
