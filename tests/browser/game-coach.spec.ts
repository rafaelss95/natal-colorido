import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { HOUSE_PATH } from '#tests/browser/game-steps';

test('switching the mode says that each mode keeps its own painting', async ({ page }) => {
  await page.goto(HOUSE_PATH);
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  const modeNotice = page.getByText(copy.text.gameToastModes);
  await expect(modes).toBeVisible();
  await expect(modeNotice).toBeHidden();
  await modes.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(modeNotice).toBeVisible();
  await expect(modeNotice).toBeHidden();
  await modes.getByRole('button', { name: copy.text.gameModeNumber }).click();
  await expect(modeNotice).toBeVisible();
});
