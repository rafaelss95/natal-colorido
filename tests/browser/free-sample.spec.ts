import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const LARGEST_GAP_IN_PIXELS = 0.1;

test('the free drawing downloads as a PDF without checkout', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: copy.text.freeSampleButton }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('crispim.pdf');
  expect(await download.failure()).toBeNull();
  await expect(page).toHaveURL('/');
});

test('the download icon ends on the line where the text sits', async ({ page }) => {
  await page.goto('/');
  const gapInPixels = await page
    .getByRole('link', { name: copy.text.freeSampleButton })
    .evaluate((link) => {
      const icon = link.querySelector<SVGPathElement>('[data-part="button-icon"] path');
      const text = link.querySelector<HTMLElement>('[data-part="button-text"]');
      const matrix = icon?.getScreenCTM();
      if (icon == null || text == null || matrix == null) {
        throw new Error('Expected an icon beside a text');
      }
      const STROKE_SIDE_COUNT = 2;
      const { bottom } = DOMRect.fromRect(icon.getBBox());
      const strokeWidth = Number(getComputedStyle(icon).strokeWidth.replace('px', ''));
      const iconBottom = new DOMPoint(0, bottom + strokeWidth / STROKE_SIDE_COUNT).matrixTransform(
        matrix,
      ).y;
      const baselineMark = document.createElement('span');
      baselineMark.style.display = 'inline-block';
      text.append(baselineMark);
      const textBottom = baselineMark.getBoundingClientRect().bottom;
      baselineMark.remove();
      return Math.abs(iconBottom - textBottom);
    });
  expect(gapInPixels).toBeLessThan(LARGEST_GAP_IN_PIXELS);
});
