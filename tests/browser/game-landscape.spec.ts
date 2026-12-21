import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { requiredBox } from '#tests/browser/required-box';

const EDGE_TOLERANCE_IN_PIXELS = 1;
const MINIMUM_SHEET_SHARE_RATIO = 0.65;
const workshopPath = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce', viewport: { height: 390, width: 844 } });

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

test('a phone on its side puts the colors and the tools beside a tall drawing', async ({
  page,
}) => {
  await page.goto(workshopPath);
  await expect(page.getByRole('button', { name: copy.text.gameBackLabel })).toBeVisible();
  await expect(page.locator('[data-part="game-toolbar"]')).toBeVisible();
  const sheet = await requiredBox(page.locator('[data-part="game-sheet"]'), 'sheet');
  const panel = await requiredBox(page.locator('[data-part="game-panel"]'), 'panel');
  const toolbar = await requiredBox(page.locator('[data-part="game-toolbar"]'), 'toolbar');
  expect(panel.x + panel.width).toBeLessThanOrEqual(sheet.x);
  expect(toolbar.x).toBeGreaterThanOrEqual(sheet.x + sheet.width - 1);
  expect(sheet.height).toBeGreaterThanOrEqual(
    (page.viewportSize()?.height ?? 0) * MINIMUM_SHEET_SHARE_RATIO,
  );
});

test('on a phone on its side the top bar keeps its parts apart', async ({ page }) => {
  await page.goto(workshopPath);
  const back = page.getByRole('button', { name: copy.text.gameBackLabel });
  await expect(back).toBeVisible();
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  const coach = page.locator('[data-part="game-coach"]');
  expect(overlaps(await back.boundingBox(), await coach.boundingBox())).toBe(false);
  expect(overlaps(await modes.boundingBox(), await coach.boundingBox())).toBe(false);
  expect(
    overlaps(
      await coach.boundingBox(),
      await page.locator('[data-part="game-sheet"]').boundingBox(),
    ),
  ).toBe(false);
});

test('on a phone on its side every free color fits beside the drawing', async ({ page }) => {
  await page.goto(workshopPath);
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  await modes.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeVisible();
  const panel = await requiredBox(page.locator('[data-part="game-panel"]'), 'panel');
  const lastSwatch = await requiredBox(
    page.locator('[data-part="game-free-swatch"]').last(),
    'last swatch',
  );
  expect(lastSwatch.y + lastSwatch.height).toBeLessThanOrEqual(
    panel.y + panel.height + EDGE_TOLERANCE_IN_PIXELS,
  );
});

type Box = Exclude<Awaited<ReturnType<Locator['boundingBox']>>, null>;
