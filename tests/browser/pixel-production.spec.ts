import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { PixelRecording } from '#tests/browser/pixel-steps';
import { CheckoutLocation } from '#source/checkout-location';
import { COOKIE_CHOICE_STORAGE_KEY, CookieChoice } from '#source/cookie-consent';
import { leaveThroughTop, settleVisit } from '#tests/browser/exit-offer-steps';
import { PIXEL_PREVIEW_ADDRESS } from '#tests/browser/pixel-preview';
import { callsNamed, eventDetails, recordPixel } from '#tests/browser/pixel-steps';

const LOAD_COUNT = 2;
const OFFER_VALUE = 14.97;
const PHONE_WIDTH_LIMIT_IN_PIXELS = 600;
const REGULAR_DAY = new Date('2027-01-10T12:00:00-03:00');
const REGULAR_VALUE = 29.9;
const productDetails = {
  content_ids: ['natal-colorido'],
  content_type: 'product',
  currency: 'BRL',
};
const checkoutEvents = ['InitiateCheckout', 'Purchase'] as const;
const visitTags = {
  fbclid: 'test-click',
  utm_campaign: 'natal-2026',
  utm_content: 'teste',
  utm_medium: 'stories',
  utm_source: 'instagram',
} as const;

test.use({ baseURL: PIXEL_PREVIEW_ADDRESS });

test('the production page loads the pixel in the head, before the shop it reports on', async ({
  request,
}) => {
  const response = await request.get('/');
  const html = await response.text();
  const head = html.slice(0, html.indexOf('</head>'));
  expect(head.match(/fbevents\.js/gu)).toHaveLength(1);
  expect(html.indexOf('fbevents.js')).toBeLessThan(html.indexOf('data-part="shop"'));
});

test('a first visit reports the shop while the cookie notice is still open', async ({ page }) => {
  const pixel = await recordPixel(page);
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toBeVisible();
  await expect
    .poll(() => eventDetails(pixel, 'ViewContent'))
    .toStrictEqual({ ...productDetails, content_name: expect.any(String), value: OFFER_VALUE });
  expect(pixel.libraryLoadCount).toBe(1);
  expect(callsNamed(pixel, 'PageView')).toHaveLength(1);
  await expectShopVisit(page, pixel);
  await page.locator('[data-part="cookie-accept"]').click();
  await expect(page.locator('[data-part="cookie-banner"]')).toBeHidden();
  expect(callsNamed(pixel, 'PageView')).toHaveLength(1);
  expect(callsNamed(pixel, 'ViewContent')).toHaveLength(1);
  expect(pixel.libraryLoadCount).toBe(1);
});

test('refusing cookies stops later events and blocks the pixel on the next load', async ({
  page,
}) => {
  const pixel = await recordPixel(page);
  await page.goto('/');
  await expect.poll(() => callsNamed(pixel, 'ViewContent')).toHaveLength(1);
  await page.locator('[data-part="cookie-refuse"]').click();
  await expect(page.locator('[data-part="cookie-banner"]')).toBeHidden();
  const counts = eventCounts(pixel);
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  await page.keyboard.press('Escape');
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  await page.locator('[data-part="offer"] [data-part="buy-button"]').first().click();
  expect(eventCounts(pixel)).toStrictEqual(counts);
  await page.reload();
  await expect(page.locator('[data-part="cookie-banner"]')).toBeHidden();
  expect(pixel.libraryLoadCount).toBe(1);
  expect(eventCounts(pixel)).toStrictEqual(counts);
  expect(pixel.blockedHosts.filter((host) => host.includes('facebook'))).toStrictEqual([]);
});

test('a refusal saved in another tab while the page loads stops the pixel too', async ({
  page,
}) => {
  const pixel = await recordPixel(page);
  await page.addInitScript(
    ({ choice, key }) => {
      document.addEventListener('readystatechange', () => {
        if (document.readyState === 'interactive') {
          localStorage.setItem(key, choice);
        }
      });
    },
    { choice: CookieChoice.REFUSED, key: COOKIE_CHOICE_STORAGE_KEY },
  );
  await page.goto('/');
  await expect(page.locator('[data-part="cookie-banner"]')).toBeHidden();
  const counts = eventCounts(pixel);
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  await page.locator('[data-part="offer"] [data-part="buy-button"]').first().click();
  expect(eventCounts(pixel)).toStrictEqual(counts);
});

test('a returning visitor with saved consent is reported on every load, once per page', async ({
  page,
}) => {
  const pixel = await recordPixel(page, { choice: CookieChoice.ACCEPTED });
  await page.goto('/');
  await expect.poll(() => callsNamed(pixel, 'ViewContent')).toHaveLength(1);
  await expectShopVisit(page, pixel);
  await page.reload();
  await expect.poll(() => callsNamed(pixel, 'ViewContent')).toHaveLength(LOAD_COUNT);
  expect(callsNamed(pixel, 'PageView')).toHaveLength(LOAD_COUNT);
  expect(pixel.libraryLoadCount).toBe(LOAD_COUNT);
  const clickCount = callsNamed(pixel, 'BuyButtonClick').length;
  await page.locator('[data-part="hero"] [data-part="buy-button"]').click();
  await expect.poll(() => callsNamed(pixel, 'BuyButtonClick')).toHaveLength(clickCount + 1);
});

test('the shop reports the regular price after the offer ends', async ({ page }) => {
  const pixel = await recordPixel(page, { choice: CookieChoice.ACCEPTED, day: REGULAR_DAY });
  await page.goto('/');
  await expect
    .poll(() => eventDetails(pixel, 'ViewContent'))
    .toMatchObject({ currency: 'BRL', value: REGULAR_VALUE });
  await page.locator('[data-part="hero"] [data-part="buy-button"]').click();
  await expect
    .poll(() => eventDetails(pixel, 'BuyButtonClick'))
    .toMatchObject({ location: CheckoutLocation.HERO, value: REGULAR_VALUE });
});

test('every buy button reports where it sits and keeps the visit tags', async ({
  hasTouch,
  page,
}) => {
  const pixel = await recordPixel(page, { choice: CookieChoice.ACCEPTED });
  await page.goto(`/?${String(new URLSearchParams(visitTags))}`);
  await expect.poll(() => callsNamed(pixel, 'ViewContent')).toHaveLength(1);
  for (const location of buyLocations(page, hasTouch)) {
    const button = await shownBuyButton(page, location);
    const address = new URL((await button.getAttribute('href')) ?? '');
    for (const [name, value] of Object.entries(visitTags)) {
      expect(address.searchParams.get(name)).toBe(value);
    }
    const clickCount = callsNamed(pixel, 'BuyButtonClick').length;
    await button.click();
    await expect.poll(() => callsNamed(pixel, 'BuyButtonClick')).toHaveLength(clickCount + 1);
    expect(eventDetails(pixel, 'BuyButtonClick')).toMatchObject({
      ...productDetails,
      location,
      value: OFFER_VALUE,
    });
  }
  expect(
    pixel.calls.filter(({ name }) => checkoutEvents.some((event) => event === name)),
  ).toStrictEqual([]);
});

function buyLocations(page: Page, hasTouch: boolean): ReadonlyArray<CheckoutLocation> {
  const locations: CheckoutLocation[] = [];
  if (!hasTouch) {
    locations.push(CheckoutLocation.EXIT_OFFER);
  }
  locations.push(
    isPhone(page) ? CheckoutLocation.MOBILE_BAR : CheckoutLocation.HEADER,
    CheckoutLocation.HERO,
    CheckoutLocation.PREVIEWS,
    CheckoutLocation.GIFT,
    CheckoutLocation.OFFER,
    CheckoutLocation.FINAL,
  );
  return locations;
}

function eventCounts(pixel: PixelRecording): Record<string, number> {
  return {
    BuyButtonClick: callsNamed(pixel, 'BuyButtonClick').length,
    OpenSample: callsNamed(pixel, 'OpenSample').length,
    PageView: callsNamed(pixel, 'PageView').length,
    ViewContent: callsNamed(pixel, 'ViewContent').length,
    ViewOffer: callsNamed(pixel, 'ViewOffer').length,
    ViewSamples: callsNamed(pixel, 'ViewSamples').length,
  };
}

async function expectShopVisit(page: Page, pixel: PixelRecording): Promise<void> {
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect.poll(() => callsNamed(pixel, 'ViewSamples')).toHaveLength(1);
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  await expect
    .poll(() => eventDetails(pixel, 'OpenSample'))
    .toMatchObject({ ...productDetails, location: CheckoutLocation.PREVIEWS, value: OFFER_VALUE });
  await page.keyboard.press('Escape');
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  await expect.poll(() => callsNamed(pixel, 'ViewOffer')).toHaveLength(1);
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  expect(callsNamed(pixel, 'ViewSamples')).toHaveLength(1);
  expect(callsNamed(pixel, 'ViewOffer')).toHaveLength(1);
  expect(callsNamed(pixel, 'OpenSample')).toHaveLength(1);
}

function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < PHONE_WIDTH_LIMIT_IN_PIXELS;
}

async function shownBuyButton(page: Page, location: CheckoutLocation): Promise<Locator> {
  const area = `[data-checkout-location="${location}"]`;
  const button = page.locator(
    `${area}[data-part="buy-button"], ${area} [data-part="buy-button"]:not([data-checkout-location])`,
  );
  switch (location) {
    case CheckoutLocation.EXIT_OFFER:
      await settleVisit(page);
      await leaveThroughTop(page);
      break;
    case CheckoutLocation.FINAL:
    case CheckoutLocation.GIFT:
    case CheckoutLocation.HEADER:
    case CheckoutLocation.HERO:
      await button.scrollIntoViewIfNeeded();
      break;
    case CheckoutLocation.MOBILE_BAR:
      await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
      break;
    case CheckoutLocation.OFFER:
    case CheckoutLocation.PREVIEWS:
      await button.scrollIntoViewIfNeeded();
      break;
  }
  await expect(button).toBeVisible();
  return button;
}
