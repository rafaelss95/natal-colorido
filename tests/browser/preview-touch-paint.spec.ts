import { expect, test } from '@playwright/test';

test.skip(({ hasTouch }) => !hasTouch, 'touch screens paint the drawings by themselves');

test('a drawing paints itself once as it comes into view and goes back to lines', async ({
  page,
}) => {
  await page.goto('/');
  const card = page.locator('[data-part="sample-card"]').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute('data-painted');
  await expect(card).not.toHaveAttribute('data-painted');
  expect(
    await card
      .locator('[data-part="drawing-color"] img')
      .first()
      .evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
});
