import { expect, test } from '@playwright/test';
import { copy, formatCopyText } from '#source/copy.ts';
import { gameDrawings } from '#source/game-library.ts';
import {
  SETTLED_VISIT_IN_MILLISECONDS,
  leaveThroughTop,
  openPage,
} from '#tests/browser/exit-offer-steps.ts';

test.skip(({ isMobile }) => !isMobile, 'only phones have no mouse to leave with');

test('a phone visitor never sees the exit offer', async ({ page }) => {
  await openPage(page);
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  await expect(
    page.getByRole('dialog', {
      name: formatCopyText(copy.text.exitOfferTitle, { drawingCount: gameDrawings.length }),
    }),
  ).toBeHidden();
});
