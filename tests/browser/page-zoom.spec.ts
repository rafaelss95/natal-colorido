import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

test('the zoom dialog keeps its size while the drawing loads', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  let releaseImages = (): void => undefined;
  const heldImages = new Promise<void>((resolve) => {
    releaseImages = resolve;
  });
  await page.route('**/*.webp', async (route) => {
    await heldImages;
    await route.continue();
  });
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(copy.text.gameLoading)).toBeVisible();
  const loadingBox = await dialog.boundingBox();
  releaseImages();
  await expect(dialog.getByRole('img').first()).toHaveJSProperty('complete', true);
  expect(await dialog.boundingBox()).toEqual(loadingBox);
});
