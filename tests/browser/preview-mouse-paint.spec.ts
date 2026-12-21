import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test.skip(({ hasTouch }) => hasTouch, 'a mouse paints the drawings on hover');

test.use({ reducedMotion: 'reduce' });

test('the pointer over a drawing shows the look that is not selected', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-part="sample-card"]').first();
  const lineClip = await hoverFirstCard(card);
  const colorClip = await readColorClip(card);
  await page.mouse.move(0, 0);
  await expect.poll(() => readColorClip(card)).toBe(lineClip);
  await page.getByRole('tab', { name: copy.text.previewColorTab }).click();
  await expect.poll(() => readColorClip(card)).toBe(colorClip);
  await card.hover();
  await expect.poll(() => readColorClip(card)).toBe(lineClip);
});

test('a drawing behind its zoom goes back to the selected look', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const card = page.locator('[data-part="sample-card"]').first();
  const lineClip = await hoverFirstCard(card);
  await card.locator('[data-part="page-zoom"]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(() => readColorClip(card)).toBe(lineClip);
});

function readColorClip(card: Locator): Promise<string> {
  return card
    .locator('[data-part="drawing-color"]')
    .first()
    .evaluate((layer) => getComputedStyle(layer).clipPath);
}

async function hoverFirstCard(card: Locator): Promise<string> {
  await card.scrollIntoViewIfNeeded();
  const lineClip = await readColorClip(card);
  await card.hover();
  await expect.poll(() => readColorClip(card)).not.toBe(lineClip);
  return lineClip;
}
