import { expect, test } from '@playwright/test';

test('the lights of each section hang inside the box that cuts them', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('[data-part="section-edge"]').evaluateAll((elements) =>
    elements.map((element) => {
      const edgeBox = element.getBoundingClientRect();
      const lightsBox = element.querySelector('svg')?.getBoundingClientRect();
      return {
        above: lightsBox == null ? null : lightsBox.top - edgeBox.top,
        below: lightsBox == null ? null : edgeBox.bottom - lightsBox.bottom,
      };
    }),
  );
  expect(edges).not.toHaveLength(0);
  for (const { above, below } of edges) {
    expect(above).toBeGreaterThanOrEqual(0);
    expect(below).toBeGreaterThanOrEqual(0);
  }
});
