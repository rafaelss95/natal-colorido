import { expect, test } from '@playwright/test';
import { copy, guaranteeNote } from '#source/copy';
import { storeNumbers } from '#source/store-numbers';

const LAPTOP_HEIGHT_IN_PIXELS = 760;
const LAPTOP_WIDTH_IN_PIXELS = 1440;

test.skip(({ isMobile }) => isMobile, 'the test sets the laptop size itself');

test('on a 13-inch laptop the whole book offer fits one screen', async ({ page }) => {
  await page.setViewportSize({ height: LAPTOP_HEIGHT_IN_PIXELS, width: LAPTOP_WIDTH_IN_PIXELS });
  await page.goto('/');
  await page.getByRole('link', { exact: true, name: copy.text.navigationBook }).first().click();
  await expect(page.getByText(copy.text.includedTitle, { exact: true })).toBeInViewport();
  await expect(page.getByText(guaranteeNote(storeNumbers.guaranteeInDays)).first()).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator('[data-part="offer-label"]')).toHaveText(copy.text.slideCover);
  await expect(page.locator('[data-part="offer-label"]')).toBeInViewport({ ratio: 1 });
});
