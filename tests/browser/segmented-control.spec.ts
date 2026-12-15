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
  await expect(detailed).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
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

test('the game modes are as wide as each other and the pill only changes side', async ({
  page,
}) => {
  await page.goto(`${GAME_PATH}#rubi`);
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  const numberMode = modes.getByRole('button', { name: copy.text.gameModeNumber });
  const freeMode = modes.getByRole('button', { name: copy.text.gameModeFree });
  await expect(numberMode).toBeVisible();
  const numberBox = await numberMode.boundingBox();
  const freeBox = await freeMode.boundingBox();
  expect(Math.abs((numberBox?.width ?? 0) - (freeBox?.width ?? 0))).toBeLessThan(
    PILL_TOLERANCE_IN_PIXELS,
  );
  await freeMode.click();
  const pill = modes.locator('[data-part="segmented-pill"]');
  await expect
    .poll(async () => {
      const pillBox = await pill.boundingBox();
      return Math.abs((pillBox?.x ?? 0) - (freeBox?.x ?? 0));
    })
    .toBeLessThan(PILL_TOLERANCE_IN_PIXELS);
});
