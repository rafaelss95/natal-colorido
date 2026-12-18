import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { copy } from '#source/copy';
import { ColorScheme } from '#tests/browser/color-scheme';

const BLUE_WEIGHT_RATIO = 0.0722;
const FLARE_RATIO = 0.05;
const GAMMA_NUMBER = 2.4;
const GREEN_WEIGHT_RATIO = 0.7152;
const LARGE_TEXT_CONTRAST_RATIO = 3;
const LINEAR_DIVISOR = 12.92;
const LINEAR_LIMIT_RATIO = 0.04045;
const MAXIMUM_CHANNEL_NUMBER = 255;
const RED_WEIGHT_RATIO = 0.2126;
const SCALE_DIVISOR = 1.055;
const SCALE_SHIFT_RATIO = 0.055;
const TEXT_CONTRAST_RATIO = 4.5;
const textSizes = { bold: 18.66, regular: 24 } as const;

test.use({ bypassCSP: true, reducedMotion: 'reduce' });

for (const colorScheme of Object.values(ColorScheme)) {
  test(`the prices and the buy buttons stand out in ${colorScheme} colors`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
    await page.locator('[data-part="final-call-to-action"]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-part="mobile-bar"]')).not.toHaveAttribute('hidden');
    const texts = await page
      .locator(
        ':is([data-part="buy-button"] :is(s, span), [data-part="final-call-to-action"] s):not(:has(*))',
      )
      .filter({ hasText: /\S/u, visible: true })
      .all();
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) {
      const content = await text.textContent();
      await text.scrollIntoViewIfNeeded();
      await expect.poll(() => contrastMargin(text), content ?? '').toBeGreaterThanOrEqual(0);
    }
  });
}

async function contrastMargin(text: Locator): Promise<number> {
  const { ink, isLarge } = await text.evaluate(textLook, textSizes);
  const image = await text.screenshot({
    animations: 'disabled',
    style: '*, *::before, *::after { color: transparent !important; transition: none !important; }',
  });
  const pixels = await sharp(image).removeAlpha().raw().toBuffer();
  let lowest = Number.POSITIVE_INFINITY;
  for (let offset = 0; offset < pixels.length; offset += ink.channels.length) {
    const background = [...pixels.subarray(offset, offset + ink.channels.length)];
    const shown = background.map(
      (value, channel) => (ink.channels[channel] ?? 0) * ink.alpha + value * (1 - ink.alpha),
    );
    const [lighter = 0, darker = 0] = [luminance(shown), luminance(background)].toSorted(
      (one, other) => other - one,
    );
    lowest = Math.min(lowest, (lighter + FLARE_RATIO) / (darker + FLARE_RATIO));
  }
  return lowest - (isLarge ? LARGE_TEXT_CONTRAST_RATIO : TEXT_CONTRAST_RATIO);
}

function luminance(channels: ReadonlyArray<number>): number {
  const [red = 0, green = 0, blue = 0] = channels.map((value) => {
    const share = value / MAXIMUM_CHANNEL_NUMBER;
    return share <= LINEAR_LIMIT_RATIO
      ? share / LINEAR_DIVISOR
      : ((share + SCALE_SHIFT_RATIO) / SCALE_DIVISOR) ** GAMMA_NUMBER;
  });
  return red * RED_WEIGHT_RATIO + green * GREEN_WEIGHT_RATIO + blue * BLUE_WEIGHT_RATIO;
}

function textLook(element: Element, sizes: LargeTextSizes): TextLook {
  const { color, fontSize, fontWeight } = getComputedStyle(element);
  const context = document.createElement('canvas').getContext('2d');
  if (context == null) {
    throw new Error('Missing a canvas to read the color');
  }
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = context.getImageData(0, 0, 1, 1).data;
  const opaqueAlpha = 255;
  const boldWeight = 700;
  const size = Number(fontSize.replace('px', ''));
  return {
    ink: { alpha: alpha / opaqueAlpha, channels: [red, green, blue] },
    isLarge: size >= (Number(fontWeight) >= boldWeight ? sizes.bold : sizes.regular),
  };
}

type LargeTextSizes = { bold: number; regular: number };

type TextInk = { alpha: number; channels: ReadonlyArray<number> };

type TextLook = { ink: TextInk; isLarge: boolean };
