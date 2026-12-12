import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { securityViolations } from '#tests/browser/security-steps.ts';

test('the page runs within its content security policy', async ({ page }) => {
  const violations = securityViolations(page);
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.faqPriceQuestion }).click();
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.goto('/privacidade');
  expect(violations).toEqual([]);
});
