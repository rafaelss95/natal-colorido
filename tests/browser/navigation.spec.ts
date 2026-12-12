import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

const SCROLL_DISTANCE_IN_PIXELS = 4000;

test.use({ reducedMotion: 'reduce' });

test('the logo goes back to the top without reloading the page', async ({ page }) => {
  let loadCount = 0;
  page.on('load', () => {
    loadCount += 1;
  });
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1 });
  await title.hover();
  await page.mouse.wheel(0, SCROLL_DISTANCE_IN_PIXELS);
  await expect(title).not.toBeInViewport();
  await page.getByRole('link', { name: copy.text.ebookTitle }).click();
  await expect(title).toBeInViewport();
  expect(loadCount).toBe(1);
});

test('the logo clears the section from the address', async ({ page }) => {
  await page.goto('/#oferta');
  await page.getByRole('link', { name: copy.text.ebookTitle }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await expect(page).toHaveURL(/\/$/u);
});
