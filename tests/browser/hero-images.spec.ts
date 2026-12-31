import { expect, test } from '@playwright/test';

const SHARP_DENSITY_NUMBER = 3;
const TABLET_WIDTH_IN_PIXELS = 640;

test.use({ deviceScaleFactor: SHARP_DENSITY_NUMBER });

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the book page and the game screen only show in the phone hero',
);

test('the phone hero book page and game screen load sharp enough for a 3x screen', async ({
  page,
}) => {
  await page.goto('/');
  const products = page.locator('[data-part="hero-products"]');
  const pictures = await products.locator('picture').all();
  expect(pictures.length).toBeGreaterThan(0);
  await expect(products.locator('img')).toHaveCount(pictures.length);
  for (const picture of pictures) {
    const image = picture.locator('img');
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.complete))
      .toBe(true);
    const { chosenSource, shownWidth } = await image.evaluate((element: HTMLImageElement) => ({
      chosenSource: new URL(element.currentSrc).pathname,
      shownWidth: element.clientWidth,
    }));
    const sourceSets: string[] = [];
    for (const candidate of await picture.locator('img, source').all()) {
      sourceSets.push((await candidate.getAttribute('srcset')) ?? '');
    }
    expect(chosenWidth(sourceSets.join(','), chosenSource)).toBeGreaterThanOrEqual(
      shownWidth * SHARP_DENSITY_NUMBER,
    );
  }
});

function chosenWidth(sourceSet: string, chosenSource: string): number {
  for (const candidate of sourceSet.split(',')) {
    const [source = '', descriptor = ''] = candidate.trim().split(' ');
    if (source !== chosenSource) {
      continue;
    }
    return Number(descriptor.replace(/w$/u, ''));
  }
  return 0;
}
