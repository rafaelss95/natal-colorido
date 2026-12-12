import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

test('the page runs within its content security policy', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text());
    }
  });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.faqPriceQuestion }).click();
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.goto('/privacidade');
  expect(violations).toEqual([]);
});
