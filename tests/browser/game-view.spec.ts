import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { slug } from '#source/slug';
import { ColorScheme } from '#tests/browser/color-scheme';

const TOOLTIP_GAP_IN_PIXELS = 8;
const TOOLTIP_EDGE_INSET_IN_PIXELS = 4;
const COLOR_TOLERANCE_NUMBER = 3;
const PIXEL_TOLERANCE_IN_PIXELS = 1;
const HALF_RATIO = 0.5;
const DARK_TOOLTIP_BACKGROUND = 'rgb(46, 34, 28)';
const HOUSE_PATH = GAME_PATH + slug(copy.text.drawingGingerbreadHouse);
const zoomLabels = [copy.text.gameZoomFit, copy.text.gameZoomIn, copy.text.gameZoomOut] as const;

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => isMobile, 'a resting pointer exists only on wide screens');

function pixelNumber(text: string): number {
  return Number(text.replace(/px$/u, ''));
}

async function openDrawing(page: Page): Promise<void> {
  await page.goto(HOUSE_PATH);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(
    page.getByRole('heading', { name: copy.text.drawingGingerbreadHouse }),
  ).toBeVisible();
}

async function tooltipBackground(button: Locator): Promise<string> {
  const { background } = await tooltipStyle(button);
  return background;
}

async function tooltipOpacity(button: Locator): Promise<string> {
  const { opacity } = await tooltipStyle(button);
  return opacity;
}

async function tooltipPlacement(button: Locator): Promise<TooltipPlacement> {
  const style = await tooltipStyle(button);
  const textHeight =
    pixelNumber(style.height) - pixelNumber(style.paddingTop) - pixelNumber(style.paddingBottom);
  return {
    buttonBottom: style.buttonBottom,
    buttonCenter: style.buttonLeft + style.buttonWidth * HALF_RATIO,
    center: style.buttonLeft + pixelNumber(style.left),
    lineCount: Math.round(textHeight / pixelNumber(style.lineHeight)),
    top: style.buttonTop + pixelNumber(style.top),
  };
}

async function shownColor(page: Page, left: number, top: number): Promise<ReadonlyArray<number>> {
  const shot = await page.screenshot();
  const { data } = await sharp(shot)
    .extract({ height: 1, left: Math.round(left), top: Math.round(top), width: 1 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [red = 0, green = 0, blue = 0] = data;
  return [red, green, blue];
}

async function tooltipGap(button: Locator): Promise<number> {
  const { buttonBottom, top } = await tooltipPlacement(button);
  return top - buttonBottom;
}

function tooltipStyle(button: Locator): Promise<TooltipStyle> {
  return button.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const tooltip = getComputedStyle(element, '::after');
    return {
      background: tooltip.backgroundColor,
      buttonBottom: box.bottom,
      buttonLeft: box.left,
      buttonTop: box.top,
      buttonWidth: box.width,
      height: tooltip.height,
      left: tooltip.left,
      lineHeight: tooltip.lineHeight,
      opacity: tooltip.opacity,
      paddingBottom: tooltip.paddingBottom,
      paddingTop: tooltip.paddingTop,
      top: tooltip.top,
      width: tooltip.width,
    };
  });
}

test('a zoom tooltip opens below its button, centered on it', async ({ page }) => {
  await openDrawing(page);
  for (const label of zoomLabels) {
    const button = page.getByRole('button', { exact: true, name: label });
    await button.hover();
    await expect.poll(() => tooltipOpacity(button)).toBe('1');
    const placement = await tooltipPlacement(button);
    expect(placement.lineCount).toBe(1);
    expect(Math.abs(placement.top - placement.buttonBottom - TOOLTIP_GAP_IN_PIXELS)).toBeLessThan(
      PIXEL_TOLERANCE_IN_PIXELS,
    );
    expect(Math.abs(placement.center - placement.buttonCenter)).toBeLessThan(
      PIXEL_TOLERANCE_IN_PIXELS,
    );
  }
});

test('the tooltip of a disabled zoom button stays through a click until the pointer leaves', async ({
  page,
}) => {
  await openDrawing(page);
  const zoomOut = page.getByRole('button', { exact: true, name: copy.text.gameZoomOut });
  await expect(zoomOut).toBeDisabled();
  await zoomOut.hover();
  await expect.poll(() => tooltipOpacity(zoomOut)).toBe('1');
  await page.mouse.down();
  expect(await tooltipOpacity(zoomOut)).toBe('1');
  await page.mouse.up();
  expect(await tooltipOpacity(zoomOut)).toBe('1');
  await page.getByRole('button', { name: copy.text.gameBackLabel }).hover();
  await expect.poll(() => tooltipOpacity(zoomOut)).toBe('0');
});

test('a tooltip over the white drawing turns dark in the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.DARK });
  await openDrawing(page);
  const fullscreen = page.getByRole('button', { name: copy.text.gameFullscreenEnter });
  await fullscreen.hover();
  await expect(fullscreen).toHaveAttribute('data-tooltip-backdrop', 'light');
  await expect.poll(() => tooltipBackground(fullscreen)).toBe(DARK_TOOLTIP_BACKGROUND);
  const back = page.getByRole('button', { name: copy.text.gameBackLabel });
  const modes = page.getByRole('group', { name: copy.text.gameModesLabel });
  const freeMode = modes.getByRole('button', { name: copy.text.gameModeFree });
  await back.hover();
  await freeMode.hover();
  await expect(freeMode).toHaveAttribute('data-tooltip-backdrop', 'dark');
  await expect.poll(() => tooltipBackground(freeMode)).not.toBe(DARK_TOOLTIP_BACKGROUND);
});

test('the zoom in tooltip shows above the colors beside the drawing', async ({ page }) => {
  await openDrawing(page);
  const zoomIn = page.getByRole('button', { exact: true, name: copy.text.gameZoomIn });
  await zoomIn.hover();
  await expect.poll(() => tooltipOpacity(zoomIn)).toBe('1');
  const style = await tooltipStyle(zoomIn);
  const placement = await tooltipPlacement(zoomIn);
  const tooltipLeft = placement.center - pixelNumber(style.width) * HALF_RATIO;
  const [red = 0, green = 0, blue = 0] = (style.background.match(/\d+/gu) ?? []).map(Number);
  const color = await shownColor(
    page,
    tooltipLeft + TOOLTIP_EDGE_INSET_IN_PIXELS,
    placement.top + pixelNumber(style.height) * HALF_RATIO,
  );
  const [shownRed = 0, shownGreen = 0, shownBlue = 0] = color;
  expect(Math.abs(shownRed - red)).toBeLessThanOrEqual(COLOR_TOLERANCE_NUMBER);
  expect(Math.abs(shownGreen - green)).toBeLessThanOrEqual(COLOR_TOLERANCE_NUMBER);
  expect(Math.abs(shownBlue - blue)).toBeLessThanOrEqual(COLOR_TOLERANCE_NUMBER);
});

test('the Espiar tooltip follows each click and stays under its button', async ({ page }) => {
  await openDrawing(page);
  const peek = page.locator('[data-part="game-peek-button"]');
  await peek.hover();
  const labels = [copy.text.gamePeekBack, copy.text.gamePeek] as const;
  for (const label of labels) {
    await page.mouse.down();
    await page.mouse.up();
    await expect(peek).toHaveAttribute('data-tooltip', label);
    await expect.poll(() => tooltipOpacity(peek)).toBe('1');
    await expect.poll(() => tooltipGap(peek)).toBeCloseTo(TOOLTIP_GAP_IN_PIXELS, 0);
  }
});

type TooltipPlacement = {
  buttonBottom: number;
  buttonCenter: number;
  center: number;
  lineCount: number;
  top: number;
};

type TooltipStyle = {
  background: string;
  buttonBottom: number;
  buttonLeft: number;
  buttonTop: number;
  buttonWidth: number;
  height: string;
  left: string;
  lineHeight: string;
  opacity: string;
  paddingBottom: string;
  paddingTop: string;
  top: string;
  width: string;
};
