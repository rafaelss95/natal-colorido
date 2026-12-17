import { expect, test } from '@playwright/test';
import { copy, guaranteeNote } from '#source/copy';
import { ebook } from '#source/ebook';

test.skip(({ isMobile }) => isMobile, 'the test sets the laptop size itself');

test('on a 13-inch laptop the whole book offer fits one screen', async ({ page }) => {
  await page.setViewportSize({ height: 760, width: 1440 });
  await page.goto('/');
  await page.getByRole('link', { exact: true, name: copy.text.navigationBook }).first().click();
  await expect(page.getByText(copy.text.includedTitle, { exact: true })).toBeInViewport();
  await expect(page.getByText(guaranteeNote(ebook.guaranteeInDays)).first()).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator('[data-part="offer-label"]')).toHaveText(copy.text.slideCover);
  await expect(page.locator('[data-part="offer-label"]')).toBeInViewport({ ratio: 1 });
});
