import { expect, test } from '@playwright/test';
import {
  SETTLED_VISIT_IN_MILLISECONDS,
  exitOfferTitle,
  leaveThroughTop,
  openPage,
} from '#tests/browser/exit-offer-steps';

test.skip(({ isMobile }) => !isMobile, 'only phones have no mouse to leave with');

test('a phone visitor never sees the exit offer', async ({ page }) => {
  await openPage(page);
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await leaveThroughTop(page);
  await expect(page.getByRole('dialog', { name: exitOfferTitle })).toBeHidden();
});
