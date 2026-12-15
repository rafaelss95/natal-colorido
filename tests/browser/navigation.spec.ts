import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { Shortcut, shortcutWord } from '#source/typed-shortcut';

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
  await page.goto('/#livro');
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

test('a build outside production links to the game in the store footer', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: copy.text.footerGameLink })).toHaveAttribute(
    'href',
    GAME_PATH,
  );
  await expect(footer.getByRole('link', { name: copy.text.footerHomeLink })).toHaveCount(0);
});

test('a build outside production links back home in the game footer', async ({ page }) => {
  await page.goto(GAME_PATH);
  const footer = page.getByRole('navigation', { name: copy.text.footerNavigationLabel });
  await expect(footer.getByRole('link', { name: copy.text.footerHomeLink })).toHaveAttribute(
    'href',
    '/',
  );
  await expect(footer.getByRole('link', { name: copy.text.footerGameLink })).toHaveCount(0);
});

test('typing the game shortcut opens the game', async ({ page }) => {
  await page.goto('/privacidade/');
  await page.keyboard.type(shortcutWord(Shortcut.GAME));
  await expect(page).toHaveURL(GAME_PATH);
});

test('the page keeps the game address masked for the shortcut', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="store"]')).toHaveAttribute(
    'data-game-address',
    btoa(GAME_PATH),
  );
});
