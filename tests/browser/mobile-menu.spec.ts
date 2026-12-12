import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

const LAPTOP_WIDTH_IN_PIXELS = 768;

test.use({ reducedMotion: 'reduce' });

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) >= LAPTOP_WIDTH_IN_PIXELS,
  'the sections stay in the header',
);

test('the menu takes the visitor to a section and closes', async ({ page }) => {
  await page.goto('/');
  const menuButton = page.getByRole('button', { name: copy.text.menuButtonLabel });
  await menuButton.click();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  const menu = page.getByRole('navigation', { name: copy.text.navigationLabel });
  await menu.getByRole('link', { name: copy.text.navigationQuestions }).click();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: copy.text.faqTitle })).toBeInViewport();
});

test('the menu marks the current section and closes with Escape', async ({ page }) => {
  await page.goto('/#duvidas');
  const menuButton = page.getByRole('button', { name: copy.text.menuButtonLabel });
  await expect(page.getByRole('heading', { name: copy.text.faqTitle })).toBeInViewport();
  await menuButton.click();
  const menu = page.getByRole('navigation', { name: copy.text.navigationLabel });
  await expect(menu.getByRole('link', { name: copy.text.navigationQuestions })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
});
