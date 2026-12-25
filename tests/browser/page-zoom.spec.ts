import { expect, test } from '@playwright/test';
import { copy, includedPages, viewSlide, zoomPageLabel } from '#source/copy';
import { gameDrawings } from '#source/game-drawings';
import { requiredBox } from '#tests/browser/boxes';

const LONGEST_TITLE = includedPages(gameDrawings.length);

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
  expect(sizeOf(await dialog.boundingBox())).toStrictEqual(loadingSize);
});

test('a zoomed drawing switches between line art and color', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  const dialog = page.getByRole('dialog');
  const colorLayer = dialog.locator('[data-part="drawing-color"]');
  const readClip = (): Promise<string> =>
    colorLayer.evaluate((layer) => getComputedStyle(layer).clipPath);
  const lineClip = await readClip();
  const colorTab = dialog.getByRole('tab', { name: copy.text.previewColorTab });
  await colorTab.click();
  await expect(colorTab).toHaveAttribute('aria-selected', 'true');
  expect(await readClip()).not.toBe(lineClip);
  await expect
    .poll(() => colorLayer.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await dialog.getByRole('button', { name: copy.text.closeLabel }).click();
  await expect(page.getByRole('tab', { name: copy.text.previewColorTab })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('on a phone on its side the whole title of a zoomed page fits beside the close button', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ height: 390, width: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.getByRole('button', { name: viewSlide(LONGEST_TITLE) }).click();
  await page.getByRole('button', { name: zoomPageLabel(LONGEST_TITLE) }).click();
  const dialog = page.getByRole('dialog');
  const title = dialog.getByRole('heading', { name: LONGEST_TITLE });
  await expect(title).toBeVisible();
  expect(await title.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  const closeButton = dialog.getByRole('button', { name: copy.text.closeLabel });
  const { height: closeButtonHeight } = await requiredBox(closeButton, 'close button');
  const { height: titleHeight } = await requiredBox(title, 'title');
  expect(titleHeight).toBeLessThanOrEqual(closeButtonHeight);
});

function sizeOf(box: DialogBox | null): DialogBox | null {
  if (box == null) {
    return null;
  }
  return { height: Math.round(box.height), width: Math.round(box.width) };
}

type DialogBox = { height: number; width: number };
