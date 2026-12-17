import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const LARGE_PHONE_WIDTH_IN_PIXELS = 430;
const PHONE_HEIGHT_IN_PIXELS = 844;
const REGULAR_PHONE_WIDTH_IN_PIXELS = 390;
const SMALL_PHONE_WIDTH_IN_PIXELS = 360;
const TABLET_WIDTH_IN_PIXELS = 640;
const phoneWidthsInPixels = [
  SMALL_PHONE_WIDTH_IN_PIXELS,
  REGULAR_PHONE_WIDTH_IN_PIXELS,
  LARGE_PHONE_WIDTH_IN_PIXELS,
] as const;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the test sets the phone size itself',
);

test('the drawings title keeps to one line on small, regular, and large phones', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const title = page.getByRole('heading', { name: copy.text.previewsTitle });
  for (const width of phoneWidthsInPixels) {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
    const { height, lineHeight } = await title.evaluate((element) => ({
      height: element.getBoundingClientRect().height,
      lineHeight: getComputedStyle(element).lineHeight,
    }));
    const lineCount = height / pixelNumber(lineHeight);
    expect(Math.round(lineCount), `${String(width)}px`).toBe(1);
  }
});

function pixelNumber(text: string): number {
  return Number(text.replace(/px$/u, ''));
}
