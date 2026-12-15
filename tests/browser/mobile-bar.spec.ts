import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const TABLET_WIDTH_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the buy bar only shows on phones',
);

test('the phone buy bar waits until the hero buy button leaves the screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeHidden();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await heroButton.scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
});

test('a whole buy button shows on the first phone screen while the cookie notice is open', async ({
  page,
}) => {
  await page.goto('/');
  const banner = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  await expect(banner).toBeVisible();
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await expect
    .poll(async () => {
      if (await bar.isVisible()) {
        return true;
      }
      const buttonBox = await heroButton.boundingBox();
      const bannerBox = await banner.boundingBox();
      return (
        buttonBox != null && bannerBox != null && buttonBox.y + buttonBox.height <= bannerBox.y
      );
    })
    .toBe(true);
});
