import { expect, test } from '@playwright/test';

const iconBox = { halfStrokeInUnits: 1, heightInUnits: 24 } as const;
const TOLERANCE_IN_PIXELS = 0.1;

test('the drawing of an icon ends on the line of the text beside it', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const distances = await page
    .locator('[data-part="text-with-icon"]')
    .evaluateAll((elements, { halfStrokeInUnits, heightInUnits }) => {
      const found: number[] = [];
      for (const element of elements) {
        const icon = element.querySelector('svg');
        const drawing = icon?.querySelector('path')?.getBBox();
        if (icon == null || drawing == null || !element.checkVisibility()) {
          continue;
        }
        const line = document.createElement('span');
        line.style.display = 'inline-block';
        element.lastElementChild?.prepend(line);
        const { bottom } = line.getBoundingClientRect();
        line.remove();
        const { height, top } = icon.getBoundingClientRect();
        const drawingEnd = drawing.y + drawing.height + halfStrokeInUnits;
        found.push(top + (height * drawingEnd) / heightInUnits - bottom);
      }
      return found;
    }, iconBox);
  expect(distances.length).toBeGreaterThan(0);
  for (const distance of distances) {
    expect(Math.abs(distance)).toBeLessThanOrEqual(TOLERANCE_IN_PIXELS);
  }
});
