import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { DECEMBER_MONTH_NUMBER } from '#source/christmas-clock';
import { CookieChoice, COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';
import { copy, priceDeadline } from '#source/copy';
import { OFFER_LAST_DAY_NUMBER } from '#source/offer-calendar';
import { MissingPartError } from '#tests/browser/missing-part-error';

const CLEAR_MISS_IN_PIXELS = 4;
const EDGE_TOLERANCE_IN_PIXELS = 1;
const SCROLL_STEP_IN_PIXELS = 2000;
const TABLET_WIDTH_IN_PIXELS = 640;
const TALL_PHONE_HEIGHT_IN_PIXELS = 915;

test.skip(
  ({ viewport }) => (viewport?.width ?? TABLET_WIDTH_IN_PIXELS) >= TABLET_WIDTH_IN_PIXELS,
  'the buy bar only shows on phones',
);

test('on a tall phone the buy bar comes after the hero buy button and leaves only at the top', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  const scroller = page.locator('[data-part="scroll-root"]');
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeHidden();
  const firstScrollerBox = await scroller.boundingBox();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport({ ratio: 1 });
  expect(await scroller.boundingBox(), 'the bar slides over the page').toEqual(firstScrollerBox);
  await heroButton.scrollIntoViewIfNeeded();
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeInViewport({ ratio: 1 });
  await page.locator('[data-part="logo"]').first().click();
  await expect(bar).toBeHidden();
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  expect(await scroller.boundingBox(), 'the bar leaves without a jump').toEqual(firstScrollerBox);
});

test('on a tall phone the buy bar leaves after the hero entrance when the cookie choice is already saved', async ({
  page,
}) => {
  await page.setViewportSize({ height: 790, width: 390 });
  await page.addInitScript(
    ([key, value]) => {
      if (value != null) {
        localStorage.setItem(key, value);
      }
    },
    [COOKIE_CHOICE_STORAGE_KEY, CookieChoice.REFUSED] as const,
  );
  await page.goto('/');
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeHidden();
});

test('dismissing the cookie notice after scrolling keeps the buy bar over the page', async ({
  page,
}) => {
  await page.goto('/');
  const bar = page.locator('[data-part="mobile-bar"]');
  const notice = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  const scroller = page.locator('[data-part="scroll-root"]');
  await expect(notice).toBeVisible();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const [noticeBox, barBox] = await Promise.all([notice.boundingBox(), bar.boundingBox()]);
      return noticeBox != null && barBox != null && noticeBox.y + noticeBox.height <= barBox.y + 1;
    })
    .toBe(true);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(notice).toBeHidden();
  await expect(bar).toBeInViewport({ ratio: 1 });
  const settledScrollerBox = await scroller.boundingBox();
  await page.locator('[data-part="logo"]').first().click();
  await expect(bar).toBeHidden();
  expect(await scroller.boundingBox(), 'the bar leaves without a jump').toEqual(settledScrollerBox);
});

test('reopening the cookie notice after scrolling keeps the buy bar over the page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const bar = page.locator('[data-part="mobile-bar"]');
  const notice = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  const scroller = page.locator('[data-part="scroll-root"]');
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport({ ratio: 1 });
  const settledScrollerBox = await scroller.boundingBox();
  await page.getByRole('button', { name: copy.text.footerCookiesLink }).click();
  await expect(notice).toBeVisible();
  await expect(bar).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const [noticeBox, barBox] = await Promise.all([notice.boundingBox(), bar.boundingBox()]);
      return noticeBox != null && barBox != null && noticeBox.y + noticeBox.height <= barBox.y + 1;
    })
    .toBe(true);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(notice).toBeHidden();
  await expect(bar).toBeInViewport({ ratio: 1 });
  expect(await scroller.boundingBox(), 'the bar stays over the page').toEqual(settledScrollerBox);
});

test('on a short phone the buy bar stays from the first screen on', async ({ page }) => {
  await page.setViewportSize({ height: 664, width: 390 });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await expect(bar).toBeInViewport({ ratio: 1 });
  await heroButton.scrollIntoViewIfNeeded();
  await expect(heroButton).toBeInViewport({ ratio: 1 });
  await expect(bar).toBeInViewport({ ratio: 1 });
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport({ ratio: 1 });
});

test('the buy bar leaves the last line of the page free after the phone turns and turns back', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const bar = page.locator('[data-part="mobile-bar"]');
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(bar).toBeInViewport({ ratio: 1 });
  const phoneSize = page.viewportSize() ?? { height: 844, width: 390 };
  await page.setViewportSize({ height: phoneSize.width, width: phoneSize.height });
  await expect(bar).toBeHidden();
  await page.setViewportSize(phoneSize);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const footer = page.getByRole('contentinfo');
  await footer.hover();
  await expect
    .poll(async () => {
      await page.mouse.wheel(0, SCROLL_STEP_IN_PIXELS);
      const [footerBox, barBox] = await Promise.all([footer.boundingBox(), bar.boundingBox()]);
      return footerBox != null && barBox != null && footerBox.y + footerBox.height <= barBox.y + 1;
    })
    .toBe(true);
});

test('a whole buy button shows on the first phone screen while the cookie notice is open', async ({
  page,
}) => {
  await page.goto('/');
  const banner = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  await expect(banner).toBeVisible();
  const bar = page.locator('[data-part="mobile-bar"]');
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await expect
    .poll(async () => {
      if (await bar.isVisible()) {
        return true;
      }
      const buttonBox = await heroButton.boundingBox();
      const bannerBox = await banner.boundingBox();
      return (
        buttonBox != null &&
        bannerBox != null &&
        buttonBox.y + buttonBox.height <= bannerBox.y + EDGE_TOLERANCE_IN_PIXELS
      );
    })
    .toBe(true);
});

test('a hero buy button that misses the first screen by less than a pixel keeps the buy bar away', async ({
  page,
}) => {
  await page.setViewportSize({ height: TALL_PHONE_HEIGHT_IN_PIXELS, width: 390 });
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const bar = page.locator('[data-part="mobile-bar"]');
  const notice = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  const heroButton = page.locator('[data-part="hero"] [data-part="buy-button"]');
  await waitForEntrance(page);
  const [buttonBox, noticeBox] = await Promise.all([
    heroButton.boundingBox(),
    notice.boundingBox(),
  ]);
  if (buttonBox == null || noticeBox == null) {
    throw new MissingPartError('buy button in the hero or cookie notice');
  }
  const spareInPixels = Math.ceil(noticeBox.y - buttonBox.y - buttonBox.height);
  const edgeHeight = TALL_PHONE_HEIGHT_IN_PIXELS - spareInPixels;
  await page.setViewportSize({ height: edgeHeight, width: 390 });
  await page.addInitScript(() => {
    const watchBar = (): void => {
      const buyBar = document.querySelector('[data-part="mobile-bar"]');
      if (buyBar instanceof HTMLElement && buyBar.hidden === false) {
        document.documentElement.dataset.barShown = 'true';
      }
      requestAnimationFrame(watchBar);
    };
    watchBar();
  });
  await page.reload();
  await waitForEntrance(page);
  await expect(bar).toBeHidden();
  await expect(
    page.locator('html'),
    'the bar never flashes while the hero comes in',
  ).not.toHaveAttribute('data-bar-shown');
  await page.setViewportSize({ height: edgeHeight - CLEAR_MISS_IN_PIXELS, width: 390 });
  await expect(bar).toBeInViewport({ ratio: 1 });
});

test('the phone bar shows the deadline only during the offer', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T23:59:00-03:00') });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  const bar = page.locator('[data-part="mobile-bar"]');
  const deadline = bar.getByText(priceDeadline(OFFER_LAST_DAY_NUMBER, DECEMBER_MONTH_NUMBER));
  await expect(deadline).toBeVisible();
  await page.clock.fastForward('02:00');
  await page.reload();
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect(deadline).toBeHidden();
  await expect(bar).toBeVisible();
});

async function waitForEntrance(page: Page): Promise<void> {
  await expect(page.locator('[data-part="cookie-banner"]')).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
    const entrances = document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations === 1);
    await Promise.all(entrances.map((animation) => animation.finished));
  });
}
