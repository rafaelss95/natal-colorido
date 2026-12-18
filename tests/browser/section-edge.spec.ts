import { expect, test } from '@playwright/test';

test('the top of each colored section is cut on a slant', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('[data-part="section-edge"]').evaluateAll((elements) =>
    elements.map((element) => {
      const { parentElement: section } = element;
      if (section == null) {
        throw new Error('Missing the section of the edge');
      }
      const slant = getComputedStyle(element, '::before');
      return {
        box: getComputedStyle(element).backgroundColor,
        isCut: slant.clipPath.startsWith('polygon('),
        isSectionColor: slant.backgroundColor === getComputedStyle(section).backgroundColor,
      };
    }),
  );
  expect(edges).not.toHaveLength(0);
  for (const edge of edges) {
    expect(edge).toEqual({ box: 'rgba(0, 0, 0, 0)', isCut: true, isSectionColor: true });
  }
});
