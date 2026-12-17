import { expect, test } from '@playwright/test';

test.skip(({ hasTouch }) => hasTouch, 'a mouse paints the drawings on hover');

test('a drawing stays painted while the pointer is over it', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-part="sample-card"]').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).not.toHaveAttribute('data-painted');
  await card.hover();
  await expect(card).toHaveAttribute('data-painted');
  await page.mouse.move(0, 0);
  await expect(card).not.toHaveAttribute('data-painted');
});
