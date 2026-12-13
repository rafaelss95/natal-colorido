import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

const PILL_TOLERANCE_IN_PIXELS = 1;

test.use({ reducedMotion: 'reduce' });

test('the game level filter slides the shared pill under the chosen level', async ({ page }) => {
  await page.goto(GAME_PATH);
  const filter = page.getByRole('group', { name: copy.text.gameFiltersLabel });
  const detailed = filter.getByRole('button', { name: copy.text.gameFilterDetailed });
  await detailed.click();
  await expect(detailed).toHaveAttribute('aria-pressed', 'true');
  const pill = filter.locator('[data-part="segmented-pill"]');
  await expect
    .poll(async () => {
      const pillBox = await pill.boundingBox();
      const buttonBox = await detailed.boundingBox();
      return (
        Math.abs((pillBox?.x ?? 0) - (buttonBox?.x ?? 0)) +
        Math.abs((pillBox?.width ?? 0) - (buttonBox?.width ?? 0))
      );
    })
    .toBeLessThan(PILL_TOLERANCE_IN_PIXELS);
});

test('the game level filter works with the keyboard', async ({ page }) => {
  await page.goto(GAME_PATH);
  const filter = page.getByRole('group', { name: copy.text.gameFiltersLabel });
  const simple = filter.getByRole('button', { name: copy.text.gameFilterSimple });
  const detailed = filter.getByRole('button', { name: copy.text.gameFilterDetailed });
  await simple.click();
  await expect(simple).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Tab');
  await expect(detailed).toBeFocused();
  await page.keyboard.press('Space');
  await expect(detailed).toHaveAttribute('aria-pressed', 'true');
  await expect(simple).toHaveAttribute('aria-pressed', 'false');
});
