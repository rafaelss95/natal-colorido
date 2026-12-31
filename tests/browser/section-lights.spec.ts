import { expect, test } from '@playwright/test';
import { requiredBox } from '#tests/browser/boxes';

test('the lights of each section hang inside the box that cuts them', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('[data-part="section-edge"]').all();
  expect(edges).not.toHaveLength(0);
  for (const edge of edges) {
    const edgeBox = await requiredBox(edge, 'edge of a section');
    const lightsBox = await requiredBox(edge.locator('svg'), 'lights of a section');
    expect(lightsBox.y).toBeGreaterThanOrEqual(edgeBox.y);
    expect(lightsBox.y + lightsBox.height).toBeLessThanOrEqual(edgeBox.y + edgeBox.height);
  }
});
