import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test('the zoom dialog keeps its size while the drawing loads', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const { promise: heldImages, resolve: releaseImages } = Promise.withResolvers<void>();
  await page.route('**/*.webp', async (route) => {
    await heldImages;
    await route.continue();
  });
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(copy.text.gameLoading)).toBeVisible();
  await dialog.evaluate(async (element) => {
    const endingAnimations = [];
    for (const animation of element.getAnimations({ subtree: true })) {
      if (animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY) {
        continue;
      }
      endingAnimations.push(animation.finished);
    }
    await Promise.all(endingAnimations);
  });
  const loadingSize = sizeOf(await dialog.boundingBox());
  releaseImages();
  const image = dialog.getByRole('img').first();
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.complete))
    .toBe(true);
  expect(sizeOf(await dialog.boundingBox())).toEqual(loadingSize);
});

function sizeOf(box: DialogBox | null): DialogBox | null {
  if (box == null) {
    return null;
  }
  return { height: Math.round(box.height), width: Math.round(box.width) };
}

type DialogBox = { height: number; width: number };
