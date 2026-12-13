import { expect, test } from '@playwright/test';
import { copy, formatCopyText } from '#source/copy';

const trainLabel = formatCopyText(copy.text.slideColorTitle, { title: copy.text.pageTrain });

test.use({ reducedMotion: 'reduce' });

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
