import { expect, test } from '@playwright/test';
import { ColorScheme } from '#tests/browser/color-scheme';

const VIEWPORT_HEIGHT_IN_PIXELS = 800;
const viewportWidthsInPixels = [360, 390, 430, 768, 1024, 1152, 1280, 1440, 1680, 1920] as const;

test.use({ colorScheme: ColorScheme.DARK, reducedMotion: 'reduce' });

test('no star of the night sky touches the text or the buttons of the hero', async ({ page }) => {
  await page.goto('/');
  for (const width of viewportWidthsInPixels) {
    await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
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
        if (boxes.some(touchesStar)) {
          touched.push(element.textContent.trim());
        }
      }
      return touched;
    });
    expect(touchedTexts, `at ${String(width)}px`).toEqual([]);
  }
});
