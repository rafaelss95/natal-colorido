import { expect, test } from '@playwright/test';
import { ColorScheme } from '#tests/browser/color-scheme';

const DESKTOP_WIDTH_IN_PIXELS = 1440;
const LAPTOP_WIDTH_IN_PIXELS = 1152;
const LARGE_DESKTOP_WIDTH_IN_PIXELS = 1920;
const LARGE_PHONE_WIDTH_IN_PIXELS = 430;
const NARROW_DESKTOP_WIDTH_IN_PIXELS = 1280;
const PHONE_WIDTH_IN_PIXELS = 390;
const SMALL_LAPTOP_WIDTH_IN_PIXELS = 1024;
const SMALL_PHONE_WIDTH_IN_PIXELS = 360;
const TABLET_WIDTH_IN_PIXELS = 768;
const viewportWidthsInPixels = [
  SMALL_PHONE_WIDTH_IN_PIXELS,
  PHONE_WIDTH_IN_PIXELS,
  LARGE_PHONE_WIDTH_IN_PIXELS,
  TABLET_WIDTH_IN_PIXELS,
  SMALL_LAPTOP_WIDTH_IN_PIXELS,
  LAPTOP_WIDTH_IN_PIXELS,
  NARROW_DESKTOP_WIDTH_IN_PIXELS,
  DESKTOP_WIDTH_IN_PIXELS,
  LARGE_DESKTOP_WIDTH_IN_PIXELS,
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each width itself');

test.use({ colorScheme: ColorScheme.DARK, reducedMotion: 'reduce' });

test('no star of the night sky touches the text or the buttons of the hero', async ({ page }) => {
  await page.goto('/');
  for (const width of viewportWidthsInPixels) {
    await page.setViewportSize({ height: 800, width });
    const touchedTexts = await page.locator('[data-part="hero"]').evaluate((hero) => {
      const stars = [...hero.querySelectorAll('[data-part="night-stars"] use')].flatMap((star) => {
        const box = star.getBoundingClientRect();
        return box.width === 0 ? [] : [box];
      });
      const touchesStar = (box: DOMRect): boolean =>
        stars.some(
          (star) =>
            star.left < box.right &&
            star.right > box.left &&
            star.top < box.bottom &&
            star.bottom > box.top,
        );
      const touched: string[] = [];
      for (const element of hero.querySelectorAll('a, h1, p, [data-part="product-pair-caption"]')) {
        if (!element.checkVisibility() || element.closest('[aria-hidden="true"]') != null) {
          continue;
        }
        const range = document.createRange();
        range.selectNodeContents(element);
        const boxes = element.matches('a')
          ? [element.getBoundingClientRect()]
          : [...range.getClientRects()];
        if (boxes.some((box) => touchesStar(box))) {
          touched.push(element.textContent.trim());
        }
      }
      return touched;
    });
    expect(touchedTexts, `at ${String(width)}px`).toStrictEqual([]);
  }
});
