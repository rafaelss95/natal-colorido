import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const EDGE_TOLERANCE_IN_PIXELS = 1;
const workshopPath = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce' });

function overlaps(one: Box | null, other: Box | null): boolean {
  if (one == null || other == null) {
    return true;
  }
  const overlapsSideways =
    one.x + EDGE_TOLERANCE_IN_PIXELS < other.x + other.width &&
    other.x + EDGE_TOLERANCE_IN_PIXELS < one.x + one.width;
  const overlapsUpright =
    one.y + EDGE_TOLERANCE_IN_PIXELS < other.y + other.height &&
    other.y + EDGE_TOLERANCE_IN_PIXELS < one.y + one.height;
  return overlapsSideways && overlapsUpright;
}

test('the toolbar and the title never cover the drawing', async ({ page }) => {
  await page.goto(workshopPath);
  const title = page.getByRole('heading', { name: copy.text.drawingWorkshop });
  await expect(title).toBeVisible();
  const sheet = await page.locator('[data-part="game-sheet"]').boundingBox();
  const toolbar = await page.locator('[data-part="game-toolbar"]').boundingBox();
  expect(overlaps(sheet, toolbar)).toBe(false);
  expect(overlaps(sheet, await title.boundingBox())).toBe(false);
});

type Box = Exclude<Awaited<ReturnType<Locator['boundingBox']>>, null>;
