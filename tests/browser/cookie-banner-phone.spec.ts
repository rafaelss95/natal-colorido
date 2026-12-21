import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { MissingPartError } from '#tests/browser/missing-part-error';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

const DEFAULT_TEXT_IN_PERCENT = 100;
const EDGE_DISTANCE_IN_PIXELS = 3;
const EDGE_TEXT_IN_PERCENT = 130;
const EDGE_TOLERANCE_IN_PIXELS = 1;
const FOCUS_RING_IN_PIXELS = 4;
const HIGHEST_NOTICE_IN_PIXELS = 64;
const LARGEST_TEXT_IN_PERCENT = 200;
const NARROW_PHONE_WIDTH_IN_PIXELS = 320;
const OVERFLOW_TEXT_IN_PERCENT = 150;
const TABLET_WIDTH_IN_PIXELS = 640;
const WIDTH_TOLERANCE_IN_PIXELS = 1;
const phoneLabelNames = [copy.text.cookieAcceptLabel, copy.text.cookieRefuseLabel] as const;
const textScalesInPercent = [
  DEFAULT_TEXT_IN_PERCENT,
  EDGE_TEXT_IN_PERCENT,
  OVERFLOW_TEXT_IN_PERCENT,
  LARGEST_TEXT_IN_PERCENT,
] as const;

enum TextEnlargement {
  LETTERS = 'letters',
  PAGE = 'page',
}

const phoneScreens = [
  { height: 640, width: 360 },
  { height: 664, width: 390 },
  { height: 740, width: 430 },
] as const;
const storeBuilds = [
  { address: '/', label: 'without the ad pixel' },
  { address: `${pixelPreviewAddress}/`, label: 'with the ad pixel' },
] as const;
const phoneWidthsInPixels = [
  NARROW_PHONE_WIDTH_IN_PIXELS,
  ...phoneScreens.map((screen) => screen.width),
] as const;
const textGrowthCases = textScalesInPercent.flatMap((scaleInPercent) =>
  [TextEnlargement.LETTERS, TextEnlargement.PAGE].map((enlargement) => ({
    enlargement,
    scaleInPercent,
  })),
);

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the notice floats beside the page on wider screens',
);

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
});

async function heightOf(notice: Locator): Promise<number> {
  const box = await notice.boundingBox();
  if (box == null) {
    throw new MissingPartError('cookie notice');
  }
  return box.height;
}

for (const { address, label } of storeBuilds) {
  test(`the phone cookie notice leaves the price and a buy button on the first screen ${label}`, async ({
    page,
  }) => {
    await page.goto(address);
    const notice = page.locator('[data-part="cookie-banner"]');
    await expect(notice).toBeVisible();
    const price = page.locator('[data-part="hero-price"]');
    const heroBuyButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
    const bar = page.locator('[data-part="mobile-bar"]');
    await expect
      .poll(async () => {
        const [noticeBox, priceBox, heroBox, barBox] = await Promise.all([
          notice.boundingBox(),
          price.boundingBox(),
          heroBuyButton.boundingBox(),
          bar.boundingBox(),
        ]);
        if (noticeBox == null) {
          return false;
        }
        const isHeroAbove =
          priceBox != null &&
          heroBox != null &&
          priceBox.y + priceBox.height <= noticeBox.y &&
          heroBox.y + heroBox.height <= noticeBox.y + EDGE_TOLERANCE_IN_PIXELS;
        const isBarBelow = barBox != null && barBox.y >= noticeBox.y + noticeBox.height;
        return isHeroAbove || isBarBelow;
      })
      .toBe(true);
  });
}

test('a tap on the top of the buy bar never opens the link of the cookie notice', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ height: 640, width: 360 });
  await page.goto(`${pixelPreviewAddress}/`);
  const link = page.locator('[data-part="cookie-banner"] a');
  const bar = page.locator('[data-part="mobile-bar"]');
  await expect(bar).toBeVisible();
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const [linkBox, barBox] = await Promise.all([link.boundingBox(), bar.boundingBox()]);
  if (linkBox == null || barBox == null) {
    throw new MissingPartError('link in the notice or buy bar');
  }
  const isOnBuyBar = await page.evaluate(
    ([left = 0, top = 0]) => {
      const buyBar = document.querySelector('[data-part="mobile-bar"]');
      return buyBar?.contains(document.elementFromPoint(left, top)) ?? false;
    },
    [linkBox.x + EDGE_DISTANCE_IN_PIXELS, barBox.y + EDGE_DISTANCE_IN_PIXELS],
  );
  expect(isOnBuyBar).toBe(true);
});

test('the focus ring of the link stays inside the cookie notice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ height: 664, width: 390 });
  await page.goto(`${pixelPreviewAddress}/`);
  const notice = page.locator('[data-part="cookie-banner"]');
  await expect(page.locator('[data-part="mobile-bar"]')).toBeVisible();
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const [linkBox, noticeBox] = await Promise.all([
    notice.locator('a').boundingBox(),
    notice.boundingBox(),
  ]);
  if (linkBox == null || noticeBox == null) {
    throw new MissingPartError('cookie notice with its link');
  }
  const linkBottom = linkBox.y + linkBox.height + FOCUS_RING_IN_PIXELS;
  expect(linkBottom).toBeLessThanOrEqual(noticeBox.y + noticeBox.height);
  await expect(notice).toHaveCSS('overflow', 'visible');
});

test('the phone cookie notice casts no shadow over the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toHaveCSS('filter', 'none');
});

for (const { height, width } of phoneScreens) {
  test(`the phone cookie notice stays low at ${String(width)} pixels, so it covers less of the book`, async ({
    page,
  }) => {
    await page.setViewportSize({ height, width });
    await page.goto(`${pixelPreviewAddress}/`);
    const notice = page.locator('[data-part="cookie-banner"]');
    await expect.poll(() => heightOf(notice)).toBeLessThanOrEqual(HIGHEST_NOTICE_IN_PIXELS);
  });
}

test('the phone cookie notice keeps each label inside its button when the text grows', async ({
  page,
}) => {
  await page.goto('/');
  const notice = page.locator('[data-part="cookie-banner"]');
  await expect(notice).toBeVisible();
  for (const width of phoneWidthsInPixels) {
    await page.setViewportSize({ height: 640, width });
    for (const { enlargement, scaleInPercent } of textGrowthCases) {
      await showTextScale(page, enlargement, scaleInPercent);
      await expectButtonsToFit(
        page,
        `${String(width)} pixels, ${enlargement} at ${String(scaleInPercent)} percent`,
      );
    }
  }
});

async function expectButtonsToFit(page: Page, situation: string): Promise<void> {
  const notice = page.locator('[data-part="cookie-banner"]');
  const noticeBox = await notice.boundingBox();
  if (noticeBox == null) {
    throw new MissingPartError('cookie notice');
  }
  const widths: number[] = [];
  for (const name of phoneLabelNames) {
    const button = page.getByRole('button', { name });
    await expect(button, situation).toBeInViewport({ ratio: 1 });
    const box = await button.boundingBox();
    if (box == null) {
      throw new MissingPartError(name);
    }
    expect(box.x, situation).toBeGreaterThanOrEqual(noticeBox.x - WIDTH_TOLERANCE_IN_PIXELS);
    expect(box.x + box.width, situation).toBeLessThanOrEqual(
      noticeBox.x + noticeBox.width + WIDTH_TOLERANCE_IN_PIXELS,
    );
    const fitsLabel = await button.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    );
    expect(fitsLabel, `${name} ${situation}`).toBe(true);
    widths.push(box.width);
  }
  const [firstWidth = 0, secondWidth = 0] = widths;
  expect(Math.abs(firstWidth - secondWidth), situation).toBeLessThanOrEqual(
    WIDTH_TOLERANCE_IN_PIXELS,
  );
}

async function showTextScale(
  page: Page,
  enlargement: TextEnlargement,
  scaleInPercent: number,
): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.fontSize = '';
    for (const element of document.querySelectorAll<HTMLElement>(
      '[data-part="cookie-banner"], [data-part="cookie-banner"] *',
    )) {
      element.style.fontSize = '';
    }
  });
  switch (enlargement) {
    case TextEnlargement.LETTERS:
      await page.evaluate((textRatio) => {
        const elements = [
          ...document.querySelectorAll<HTMLElement>(
            '[data-part="cookie-banner"], [data-part="cookie-banner"] *',
          ),
        ];
        const sizes = elements.map((element) => getComputedStyle(element).fontSize);
        for (const [index, element] of elements.entries()) {
          const size = sizes[index] ?? '0px';
          element.style.fontSize = `calc(${size} * ${String(textRatio)})`;
        }
      }, scaleInPercent / DEFAULT_TEXT_IN_PERCENT);
      break;
    case TextEnlargement.PAGE:
      await page.evaluate((percent) => {
        document.documentElement.style.fontSize = `${String(percent)}%`;
      }, scaleInPercent);
      break;
  }
}
