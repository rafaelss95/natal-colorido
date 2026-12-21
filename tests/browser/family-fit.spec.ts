import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { laptopScreens } from '#tests/browser/laptop-screens';
import { MissingPartError } from '#tests/browser/missing-part-error';

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, name, width } of laptopScreens) {
  test(`the family section fits ${name}`, async ({ page }) => {
    await page.setViewportSize({ height, width });
    await page.goto('/');
    const section = page.locator('[data-part="for-whom"]');
    const photo = section.getByRole('img', { name: copy.text.familyPhotoLabel });
    const screenBox = await page.locator('[data-part="scroll-root"]').boundingBox();
    const sectionBox = await section.boundingBox();
    const photoBox = await photo.boundingBox();
    if (screenBox == null || sectionBox == null || photoBox == null) {
      throw new MissingPartError('family section');
    }
    expect(photoBox.y + photoBox.height - sectionBox.y).toBeLessThanOrEqual(screenBox.height);
  });
}
