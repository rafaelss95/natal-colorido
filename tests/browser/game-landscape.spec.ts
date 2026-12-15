import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const MINIMUM_SHEET_SHARE_RATIO = 0.75;
const workshopPath = GAME_PATH + slug(copy.text.drawingWorkshop);

test.use({ reducedMotion: 'reduce', viewport: { height: 390, width: 844 } });

function overlaps(one: Box | null, other: Box | null): boolean {
  if (one == null || other == null) {
    return true;
  }
  const overlapsSideways = one.x < other.x + other.width && other.x < one.x + one.width;
  const overlapsUpright = one.y < other.y + other.height && other.y < one.y + one.height;
  return overlapsSideways && overlapsUpright;
}

test('a phone on its side puts the colors and the tools beside a tall drawing', async ({
  page,
}) => {
  await page.goto(workshopPath);
  await expect(page.getByRole('button', { name: copy.text.gameBackLabel })).toBeVisible();
  const sheet = await page.locator('[data-part="game-sheet"]').boundingBox();
  const panel = await page.locator('[data-part="game-panel"]').boundingBox();
  const toolbar = await page.locator('[data-part="game-toolbar"]').boundingBox();
  expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(sheet?.x ?? 0);
  expect(toolbar?.x ?? 0).toBeGreaterThanOrEqual((sheet?.x ?? 0) + (sheet?.width ?? 0));
  expect(sheet?.height ?? 0).toBeGreaterThanOrEqual(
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

type Box = Exclude<Awaited<ReturnType<Locator['boundingBox']>>, null>;
