import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, formatCopyText } from '#source/copy';
import { ColorScheme } from '#tests/browser/color-scheme';

const trainLabel = formatCopyText(copy.text.slideColorTitle, { title: copy.text.pageTrain });
const LIGHT_SELECTION_RING = /rgb\(31, 74, 57\)/u;
const DARK_SELECTION_RING = /rgb\(167, 215, 187\)/u;

test.use({ reducedMotion: 'reduce' });

function ringOf(thumbnail: Locator): Promise<string> {
  return thumbnail.evaluate((element) => getComputedStyle(element, '::after').boxShadow);
}

test('a thumbnail shows its slide', async ({ page }) => {
  await page.goto('/');
  const thumbnail = page.getByRole('button', {
    name: formatCopyText(copy.text.viewSlide, { label: trainLabel }),
  });
  await thumbnail.click();
  await expect(thumbnail).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: trainLabel })).toBeVisible();
});

test('the cover thumbnail shows the whole cover shrunk to its width', async ({ page }) => {
  await page.goto('/');
  const coverThumbnail = page.getByRole('button', {
    name: formatCopyText(copy.text.viewSlide, { label: copy.text.slideCover }),
  });
  await coverThumbnail.scrollIntoViewIfNeeded();
  const miniature = coverThumbnail.locator('[data-part="cover-miniature"]');
  const cover = miniature.locator('[data-part="cover-miniature-scale"]');
  await expect
    .poll(async () => {
      const miniatureBox = await miniature.boundingBox();
      const coverBox = await cover.boundingBox();
      return Math.round(Math.abs((miniatureBox?.width ?? 0) - (coverBox?.width ?? 0)));
    })
    .toBe(0);
});

test('the selected offer thumbnail shows a visible ring in the light theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.LIGHT });
  await page.goto('/');
  const selected = page.locator('[data-part="offer"]').getByRole('button', { pressed: true });
  await expect(selected).toHaveCount(1);
  await expect.poll(() => ringOf(selected)).toMatch(LIGHT_SELECTION_RING);
});

test('the selected offer thumbnail shows a visible ring in the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.DARK });
  await page.goto('/');
  const selected = page.locator('[data-part="offer"]').getByRole('button', { pressed: true });
  await expect(selected).toHaveCount(1);
  await expect.poll(() => ringOf(selected)).toMatch(DARK_SELECTION_RING);
});
