import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test.use({ reducedMotion: 'reduce' });

test('the theme toggle switches and remembers the theme', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.themeDarkLabel }).click();
  await expect(page.getByRole('button', { name: copy.text.themeLightLabel })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: copy.text.themeLightLabel })).toBeVisible();
});

test('the theme toggle changes every color at once', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => changingColorCount(page)).toBe(0);
  const session = await page.context().newCDPSession(page);
  await session.send('Animation.setPlaybackRate', { playbackRate: 0 });
  await page.getByRole('button', { name: copy.text.themeDarkLabel }).press('Enter');
  expect(await changingColorCount(page)).toBe(0);
});

test('the theme toggle tooltip names the theme it switches to', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: copy.text.themeDarkLabel });
  await expect(toggle).toHaveAttribute('data-tooltip', copy.text.themeDarkTitle);
  await toggle.click();
  await expect(page.getByRole('button', { name: copy.text.themeLightLabel })).toHaveAttribute(
    'data-tooltip',
    copy.text.themeLightTitle,
  );
});

test('a first visit follows the device theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: copy.text.themeLightLabel })).toBeVisible();
});

test('a first visit is light when the device has no theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: copy.text.themeDarkLabel })).toBeVisible();
});

test('a saved theme wins over the device theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.themeLightLabel }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: copy.text.themeDarkLabel })).toBeVisible();
});

function changingColorCount(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty.endsWith('color'),
        ).length,
  );
}
