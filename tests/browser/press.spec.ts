import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

test.use({ reducedMotion: 'no-preference' });

async function pressCountWhileHeld(page: Page, target: Locator): Promise<number> {
  await target.hover();
  await page.mouse.down();
  const count = await target.evaluate(
    (element) =>
      element
        .getAnimations()
        .filter(
          (animation) =>
            !(animation instanceof CSSTransition) && !(animation instanceof CSSAnimation),
        ).length,
  );
  await page.mouse.up();
  return count;
}

test('a button gives way when it is pressed', async ({ page }) => {
  await page.goto('/');
  const themeButton = page.getByRole('button', { name: copy.text.themeDarkLabel });
  expect(await pressCountWhileHeld(page, themeButton)).toBeGreaterThan(0);
});

test('a raised button keeps its own press', async ({ page }) => {
  await page.goto('/');
  const ghostLink = page.getByRole('link', { name: copy.text.heroSeeDrawings });
  expect(await pressCountWhileHeld(page, ghostLink)).toBe(0);
});
