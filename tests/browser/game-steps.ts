import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';

const HALF_RATIO = 0.5;
const MAXIMUM_TAP_COUNT = 200;

function paintableLabels(page: Page): Locator {
  return page.locator('[data-part="game-labels"] text[data-current]:not([data-painted])');
}

export async function labelCenters(page: Page): Promise<ReadonlyArray<Point>> {
  const centers: Point[] = [];
  for (const label of await page.locator('[data-part="game-labels"] text').all()) {
    const box = await label.boundingBox();
    if (box == null) {
      continue;
    }
    centers.push({ left: box.x + box.width * HALF_RATIO, top: box.y + box.height * HALF_RATIO });
  }
  return centers;
}

export async function paintNextPart(page: Page): Promise<boolean> {
  const label = paintableLabels(page);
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
    if (await paintNextPart(page)) {
      continue;
    }
    await expect
      .poll(async () => (await doneDialog.isVisible()) || (await paintableLabels(page).count()) > 0)
      .toBe(true);
  }
}

type Point = { left: number; top: number };
