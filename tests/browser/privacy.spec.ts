import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { ebook } from '#source/ebook';

test('the footer leads to the privacy policy with a contact email', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { exact: true, name: copy.text.privacyLink });
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page.getByRole('heading', { level: 1, name: copy.text.privacyTitle })).toBeVisible();
  await expect(page.getByRole('link', { name: ebook.supportEmail })).toHaveAttribute(
    'href',
    `mailto:${ebook.supportEmail}`,
  );
});
