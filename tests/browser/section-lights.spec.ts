import { expect, test } from '@playwright/test';

test('the lights of each section hang inside the box that cuts them', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('[data-part="section-edge"]').evaluateAll((elements) =>
    elements.map((element) => {
      const lights = element.querySelector('svg');
      if (lights == null) {
        throw new Error('Missing the lights of the edge');
      }
      const edgeBox = element.getBoundingClientRect();
      const lightsBox = lights.getBoundingClientRect();
      return { above: lightsBox.top - edgeBox.top, below: edgeBox.bottom - lightsBox.bottom };
    }),
  );
  expect(edges).not.toHaveLength(0);
  for (const { above, below } of edges) {
    expect(above).toBeGreaterThanOrEqual(0);
    expect(below).toBeGreaterThanOrEqual(0);
  }
});
