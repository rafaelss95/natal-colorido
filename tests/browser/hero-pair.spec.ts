import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { MissingPartError } from '#tests/browser/missing-part-error';

const LARGE_DESKTOP_WIDTH_IN_PIXELS = 1440;
const NARROW_DESKTOP_WIDTH_IN_PIXELS = 1280;
const SMALL_LAPTOP_WIDTH_IN_PIXELS = 1024;
const TOLERANCE_IN_PIXELS = 1;
const desktopWidthsInPixels = [
  SMALL_LAPTOP_WIDTH_IN_PIXELS,
  NARROW_DESKTOP_WIDTH_IN_PIXELS,
  LARGE_DESKTOP_WIDTH_IN_PIXELS,
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each width itself');

test.use({ reducedMotion: 'reduce' });

test('the captions of the cover and the game sit on one line, level with the hero buttons, inside the screen', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const buyButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  const labels = page.locator('[data-part="hero-pair"] [data-part="product-pair-caption"]');
  for (const width of desktopWidthsInPixels) {
    await page.setViewportSize({ height: 900, width });
    const buttonEdges = await verticalEdges(buyButton);
    for (const label of await labels.all()) {
      const labelEdges = await verticalEdges(label);
      expect(
        Math.abs(labelEdges.top - buttonEdges.top),
        `${String(width)}px top`,
      ).toBeLessThanOrEqual(TOLERANCE_IN_PIXELS);
      expect(
        Math.abs(labelEdges.bottom - buttonEdges.bottom),
        `${String(width)}px bottom`,
      ).toBeLessThanOrEqual(TOLERANCE_IN_PIXELS);
      const text = await textExtent(label);
      expect(text.lineCount, `${String(width)}px lines`).toBe(1);
      expect(text.left, `${String(width)}px left`).toBeGreaterThanOrEqual(0);
      expect(text.right, `${String(width)}px right`).toBeLessThanOrEqual(width);
    }
  }
});

function textExtent(label: Locator): Promise<TextExtent> {
  return label.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { left, right } = range.getBoundingClientRect();
    const lineTops = new Set(
      [...element.childNodes].flatMap((node) => {
        if (node.nodeType !== Node.TEXT_NODE || (node.textContent ?? '').trim().length === 0) {
          return [];
        }
        const textRange = document.createRange();
        textRange.selectNodeContents(node);
        return [...textRange.getClientRects()].map((rectangle) => Math.round(rectangle.top));
      }),
    );
    return { left, lineCount: lineTops.size, right };
  });
}

async function verticalEdges(locator: Locator): Promise<VerticalEdges> {
  const box = await locator.boundingBox();
  if (box == null) {
    throw new MissingPartError('box for the element');
  }
  return { bottom: box.y + box.height, top: box.y };
}

type TextExtent = { left: number; lineCount: number; right: number };

type VerticalEdges = { bottom: number; top: number };
