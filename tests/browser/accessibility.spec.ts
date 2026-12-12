import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { accessibilityViolations } from '#tests/browser/accessibility-steps.ts';
import { ColorScheme } from '#tests/browser/color-scheme.ts';

test.use({ reducedMotion: 'reduce' });

test('the page has no accessibility violations in the light theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.LIGHT });
  await page.goto('/');
  expect(await accessibilityViolations(page)).toEqual([]);
});

test('the page has no accessibility violations in the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.DARK });
  await page.goto('/');
  expect(await accessibilityViolations(page)).toEqual([]);
});

test('the first Tab offers a skip link that jumps to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: copy.text.skipLink });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});
