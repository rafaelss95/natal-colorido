import { expect, test } from '@playwright/test';

const TOLERANCE_IN_PIXELS = 0.1;

test('the middle of an icon meets the middle of the capital letters beside it', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const distances = await page.locator('[data-part="icon-text"]').evaluateAll((elements) =>
    elements.map((element) => {
      const icon = element.querySelector('svg')?.getBoundingClientRect();
      const capital = document.createElement('span');
      capital.style.display = 'inline-block';
      capital.style.height = '1cap';
      element.lastElementChild?.prepend(capital);
      const letters = capital.getBoundingClientRect();
      capital.remove();
      return icon == null ? null : icon.top + icon.bottom - letters.top - letters.bottom;
    }),
  );
  expect(distances.length).toBeGreaterThan(0);
  for (const distance of distances) {
    expect(Math.abs(Number(distance))).toBeLessThanOrEqual(TOLERANCE_IN_PIXELS);
  }
});
