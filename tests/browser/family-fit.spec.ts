import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { requiredBox } from '#tests/browser/boxes';
import { laptopScreens } from '#tests/browser/laptop-screens';

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, name, width } of laptopScreens) {
  test(`the family section fits ${name}`, async ({ page }) => {
    await page.setViewportSize({ height, width });
    await page.goto('/');
    const section = page.locator('[data-part="for-whom"]');
    const photo = section.getByRole('img', { name: copy.text.familyPhotoLabel });
    const screenBox = await requiredBox(page.locator('[data-part="scroll-root"]'), 'scroll root');
    const sectionBox = await requiredBox(section, 'family section');
    const photoBox = await requiredBox(photo, 'family photo');
    expect(photoBox.y + photoBox.height - sectionBox.y).toBeLessThanOrEqual(screenBox.height);
  });
}
