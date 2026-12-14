import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';

const TIP_GAP_IN_PIXELS = 8;
const PIXEL_TOLERANCE_IN_PIXELS = 1;
const housePath = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);
const zoomLabels = [copy.text.gameZoomFit, copy.text.gameZoomIn, copy.text.gameZoomOut] as const;

test.use({ reducedMotion: 'reduce' });

test.skip(
  ({ isMobile }) => isMobile,
  'the drawing card and a resting pointer exist only on wide screens',
);

function pixelNumber(text: string): number {
  return Number(text.replace(/px$/u, ''));
}

async function openDrawing(page: Page): Promise<void> {
  await page.goto(housePath);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
}

async function tipOpacity(button: Locator): Promise<string> {
  const { opacity } = await tipStyle(button);
  return opacity;
}

async function tipPlacement(button: Locator): Promise<TipPlacement> {
  const style = await tipStyle(button);
  const [shift = '0px'] = style.translate.split(' ');
  const shiftInPixels = style.translate === 'none' ? 0 : pixelNumber(shift);
  const textHeight =
    pixelNumber(style.height) - pixelNumber(style.paddingTop) - pixelNumber(style.paddingBottom);
  return {
    buttonBottom: style.buttonBottom,
    buttonLeft: style.buttonLeft,
    left: style.buttonLeft + pixelNumber(style.left) + shiftInPixels,
    lineCount: Math.round(textHeight / pixelNumber(style.lineHeight)),
    top: style.buttonTop + pixelNumber(style.top),
  };
}

function tipStyle(button: Locator): Promise<TipStyle> {
  return button.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const tip = getComputedStyle(element, '::after');
    return {
      buttonBottom: box.bottom,
      buttonLeft: box.left,
      buttonTop: box.top,
      height: tip.height,
      left: tip.left,
      lineHeight: tip.lineHeight,
      opacity: tip.opacity,
      paddingBottom: tip.paddingBottom,
      paddingTop: tip.paddingTop,
      top: tip.top,
      translate: tip.translate,
    };
  });
}

test('a zoom tooltip opens to the right, below its button, on the drawing', async ({ page }) => {
  await openDrawing(page);
  const panelBox = await page.locator('[data-part="game-panel"]').boundingBox();
  const panelRight = (panelBox?.x ?? 0) + (panelBox?.width ?? 0);
  for (const label of zoomLabels) {
    const button = page.getByRole('button', { exact: true, name: label });
    await button.hover();
    await expect.poll(() => tipOpacity(button)).toBe('1');
    const placement = await tipPlacement(button);
    expect(placement.lineCount).toBe(1);
    expect(Math.abs(placement.top - placement.buttonBottom - TIP_GAP_IN_PIXELS)).toBeLessThan(
      PIXEL_TOLERANCE_IN_PIXELS,
    );
    const expectedLeft = Math.max(placement.buttonLeft, panelRight + TIP_GAP_IN_PIXELS);
    expect(Math.abs(placement.left - expectedLeft)).toBeLessThan(PIXEL_TOLERANCE_IN_PIXELS);
  }
});

test('the tooltip of a disabled zoom button stays through a click until the pointer leaves', async ({
  page,
}) => {
  await openDrawing(page);
  const zoomOut = page.getByRole('button', { exact: true, name: copy.text.gameZoomOut });
  await expect(zoomOut).toBeDisabled();
  await zoomOut.hover();
  await expect.poll(() => tipOpacity(zoomOut)).toBe('1');
  await page.mouse.down();
  expect(await tipOpacity(zoomOut)).toBe('1');
  await page.mouse.up();
  expect(await tipOpacity(zoomOut)).toBe('1');
  await page.getByRole('button', { name: copy.text.gameBackLabel }).hover();
  await expect.poll(() => tipOpacity(zoomOut)).toBe('0');
});

type TipPlacement = {
  buttonBottom: number;
  buttonLeft: number;
  left: number;
  lineCount: number;
  top: number;
};

type TipStyle = {
  buttonBottom: number;
  buttonLeft: number;
  buttonTop: number;
  height: string;
  left: string;
  lineHeight: string;
  opacity: string;
  paddingBottom: string;
  paddingTop: string;
  top: string;
  translate: string;
};
