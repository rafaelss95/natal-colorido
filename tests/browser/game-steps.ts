import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const HALF_RATIO = 0.5;
export const HOUSE_PATH = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);
const MAXIMUM_TAP_COUNT = 200;
export const WORKSHOP_PATH = GAME_PATH + slug(copy.text.drawingWorkshop);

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

async function paintLabel(page: Page, label: Locator): Promise<boolean> {
  if ((await label.count()) === 0) {
    return false;
  }
  const box = await label.boundingBox();
  if (box == null) {
    return false;
  }
  await page.mouse.click(box.x + box.width * HALF_RATIO, box.y + box.height * HALF_RATIO);
  return true;
}

export function paintNextPart(page: Page): Promise<boolean> {
  return paintLabel(page, paintableLabels(page).first());
}

export async function paintWholeDrawing(page: Page): Promise<PaintedLabel | null> {
  const doneDialog = page.getByRole('dialog', { name: copy.text.gameDoneTitle });
  let last: PaintedLabel | null = null;
  for (let tap = 0; tap < MAXIMUM_TAP_COUNT; tap += 1) {
    if (await doneDialog.isVisible()) {
      return last;
    }
    const label = paintableLabels(page).first();
    if ((await label.count()) > 0) {
      const [column, row, shownNumber] = await Promise.all([
        label.getAttribute('x'),
        label.getAttribute('y'),
        label.textContent(),
      ]);
      if (await paintLabel(page, label)) {
        last = { column: Number(column), row: Number(row), shownNumber: shownNumber ?? '' };
        continue;
      }
    }
    await expect
      .poll(async () => (await doneDialog.isVisible()) || (await paintableLabels(page).count()) > 0)
      .toBe(true);
  }
  return last;
}

export type PaintedLabel = { column: number; row: number; shownNumber: string };

type Point = { left: number; top: number };
