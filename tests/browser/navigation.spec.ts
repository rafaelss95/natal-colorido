import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { GAME_PATH } from '#source/game-library.ts';

const LAPTOP_WIDTH_IN_PIXELS = 768;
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

test('the menu button shows only where the header has no sections', async ({ page, viewport }) => {
  await page.goto('/');
  const isWide = (viewport?.width ?? 0) >= LAPTOP_WIDTH_IN_PIXELS;
  await expect(page.getByRole('button', { name: copy.text.menuButtonLabel })).toBeVisible({
    visible: !isWide,
  });
});

test('a build outside production links to the game in the footer', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: copy.text.footerGameLink }),
  ).toHaveAttribute('href', GAME_PATH);
});
