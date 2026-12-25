import { expect, test } from '@playwright/test';

test('the top of each colored section is cut on a slant', async ({ page }) => {
  await page.goto('/');
  const edges = await page.locator('[data-part="section-edge"]').evaluateAll((elements) =>
    elements.map((element) => {
      const { parentElement: section } = element;
      const slant = getComputedStyle(element, '::before');
      return {
        box: getComputedStyle(element).backgroundColor,
        isCut: slant.clipPath.startsWith('polygon('),
        isSectionColor:
          section != null && slant.backgroundColor === getComputedStyle(section).backgroundColor,
      };
    }),
  );
  expect(edges).not.toHaveLength(0);
  for (const edge of edges) {
    expect(edge).toStrictEqual({ box: 'rgba(0, 0, 0, 0)', isCut: true, isSectionColor: true });
  }
});
