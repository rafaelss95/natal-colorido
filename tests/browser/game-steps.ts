import type { Page } from '@playwright/test';
import { copy } from '#source/copy.ts';

const HALF_RATIO = 0.5;
const MAXIMUM_TAP_COUNT = 200;
const SETTLE_PAUSE_IN_MILLISECONDS = 100;

export async function paintNextPart(page: Page): Promise<boolean> {
  const label = page.locator('[data-part="game-labels"] text[data-current]:not([data-painted])');
  if ((await label.count()) === 0) {
    return false;
  }
  const box = await label.first().boundingBox();
  if (box == null) {
    return false;
  }
  await page.mouse.click(box.x + box.width * HALF_RATIO, box.y + box.height * HALF_RATIO);
  return true;
}

export async function paintWholeDrawing(page: Page): Promise<void> {
  const doneDialog = page.getByRole('dialog', { name: copy.text.gameDoneTitle });
  for (let tap = 0; tap < MAXIMUM_TAP_COUNT; tap += 1) {
    if (await doneDialog.isVisible()) {
      return;
    }
    if (!(await paintNextPart(page))) {
      await page.waitForTimeout(SETTLE_PAUSE_IN_MILLISECONDS);
    }
  }
}
