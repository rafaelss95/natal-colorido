import { expect, test } from '@playwright/test';

const iconBox = { halfStrokeInUnits: 1, heightInUnits: 24 } as const;
const TOLERANCE_IN_PIXELS = 0.1;

test('the drawing of an icon ends on the line of the text beside it', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const distances: number[] = [];
  for (const text of await page.locator('[data-part="text-with-icon"]').all()) {
    if (!(await text.isVisible())) {
      continue;
    }
    const lineBottom = await text.evaluate((element) => {
      const line = document.createElement('span');
      line.style.display = 'inline-block';
      element.lastElementChild?.prepend(line);
      const { bottom } = line.getBoundingClientRect();
      line.remove();
      return bottom;
    });
    const drawingBottom = await text
      .locator('svg')
      .evaluate((icon: SVGSVGElement, { halfStrokeInUnits, heightInUnits }) => {
        const drawing = icon.getBBox();
        const { height, top } = icon.getBoundingClientRect();
        const drawingEnd = drawing.y + drawing.height + halfStrokeInUnits;
        return top + (height * drawingEnd) / heightInUnits;
      }, iconBox);
    distances.push(drawingBottom - lineBottom);
  }
  expect(distances.length).toBeGreaterThan(0);
  for (const distance of distances) {
    expect(Math.abs(distance)).toBeLessThanOrEqual(TOLERANCE_IN_PIXELS);
  }
});
