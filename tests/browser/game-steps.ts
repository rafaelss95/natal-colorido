import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { MissingPartError } from '#tests/browser/missing-part-error';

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

export async function readFinishedColors(page: Page, part: PaintedLabel): Promise<FinishedColors> {
  const dot = page
    .locator('[data-part="game-number-swatches"] [data-part="game-swatch"]')
    .filter({ has: page.getByText(part.shownNumber, { exact: true }) })
    .locator('[data-part="swatch-dot"]');
  const dotColor = await dot.evaluate((element) => getComputedStyle(element).backgroundColor);
  const paintSize = await page
    .locator('[data-part="game-paint"]')
    .evaluate((paint: HTMLCanvasElement) => ({ height: paint.height, width: paint.width }));
  const pixelChannels = await page.locator('[data-part="game-done-image"]').evaluate(
    (done: HTMLCanvasElement, { column, paintHeight, paintWidth, row }) => {
      const centerDivisor = 2;
      const { height, width } = done;
      const scale = Math.min(width / paintWidth, height / paintHeight);
      const left = (width - paintWidth * scale) / centerDivisor;
      const top = (height - paintHeight * scale) / centerDivisor;
      const pixelX = Math.round(left + column * scale);
      const pixelY = Math.round(top + row * scale);
      const context = done.getContext('2d');
      return context == null ? null : [...context.getImageData(pixelX, pixelY, 1, 1).data];
    },
    {
      column: part.column,
      paintHeight: paintSize.height,
      paintWidth: paintSize.width,
      row: part.row,
    },
  );
  if (pixelChannels == null) {
    throw new MissingPartError('finished picture');
  }
  return {
    actual: colorChannels(pixelChannels),
    expected: colorChannels(dotColor.match(/\d+/gu)?.map(Number) ?? []),
  };
}

function colorChannels([red = 0, green = 0, blue = 0]: ReadonlyArray<number>): ColorChannels {
  return { blue, green, red };
}

type ColorChannels = { blue: number; green: number; red: number };

type FinishedColors = { actual: ColorChannels; expected: ColorChannels };

export type PaintedLabel = { column: number; row: number; shownNumber: string };

type Point = { left: number; top: number };
