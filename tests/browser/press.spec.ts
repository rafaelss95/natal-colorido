import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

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

test('a disabled button stays still when it is pressed, so its tooltip stays on top', async ({
  page,
}) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const zoomOut = page.getByRole('button', { exact: true, name: copy.text.gameZoomOut });
  await expect(zoomOut).toBeDisabled();
  expect(await pressCountWhileHeld(page, zoomOut)).toBe(0);
});
