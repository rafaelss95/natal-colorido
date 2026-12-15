import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { CheckoutLocation } from '#source/checkout-location';
import { CookieChoice, cookieChoiceStorageKey } from '#source/cookie-consent';
import { metaPixelScript } from '#source/meta-pixel';

const OFFER_DAY = new Date('2026-12-15T12:00:00-03:00');
const OFFER_VALUE = 14.97;
const sampleIdentifier = '123456789012345';

test.use({ bypassCSP: true });

test('after consent the pixel reports the product, the sections seen and the buttons used', async ({
  page,
}) => {
  const calls = await openStoreWithPixel(page, CookieChoice.ACCEPTED);
  await expect
    .poll(() => eventDetails(calls, 'ViewContent'))
    .toMatchObject({ content_ids: ['natal-colorido'], currency: 'BRL', value: OFFER_VALUE });
  await page.locator('[data-part="previews"]').scrollIntoViewIfNeeded();
  await expect.poll(() => eventDetails(calls, 'ViewSamples')).not.toBeNull();
  await page.locator('[data-part="previews"] [data-part="page-zoom"]').first().click();
  await expect
    .poll(() => eventDetails(calls, 'OpenSample'))
    .toMatchObject({ location: CheckoutLocation.PREVIEWS });
  await page.keyboard.press('Escape');
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  await expect.poll(() => eventDetails(calls, 'ViewOffer')).not.toBeNull();
  await page
    .locator('[data-part="offer"] [data-part="buy-button"]:not([data-checkout-location])')
    .first()
    .click();
  await expect
    .poll(() => eventDetails(calls, 'BuyButtonClick'))
    .toMatchObject({ location: CheckoutLocation.OFFER, value: OFFER_VALUE });
});

test('without consent the pixel sends nothing', async ({ page }) => {
  const calls = await openStoreWithPixel(page, CookieChoice.REFUSED);
  await page.locator('[data-part="offer"]').scrollIntoViewIfNeeded();
  await page
    .locator('[data-part="offer"] [data-part="buy-button"]:not([data-checkout-location])')
    .first()
    .click();
  expect(calls).toHaveLength(0);
});

test('every buy button sits inside a named checkout location', async ({ page }) => {
  await page.goto('/');
  const locations = Object.values<string>(CheckoutLocation);
  for (const area of await page.locator('[data-checkout-location]').all()) {
    expect(locations).toContain(await area.getAttribute('data-checkout-location'));
  }
  const buttonCount = await page.locator('[data-part="buy-button"]').count();
  expect(buttonCount).toBeGreaterThan(0);
  await expect(
    page.locator(
      '[data-checkout-location] [data-part="buy-button"], [data-checkout-location][data-part="buy-button"]',
    ),
  ).toHaveCount(buttonCount);
});

function eventDetails(calls: ReadonlyArray<PixelCall>, eventName: string): unknown {
  return calls.find(({ name }) => name === eventName)?.details ?? null;
}

async function openStoreWithPixel(
  page: Page,
  choice: CookieChoice,
): Promise<ReadonlyArray<PixelCall>> {
  const calls: PixelCall[] = [];
  await page.exposeFunction(
    'recordPixelCall',
    (command: string, name: string, details: unknown) => {
      calls.push({ command, details, name });
    },
  );
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
      Reflect.set(globalThis, 'fbq', (...details: ReadonlyArray<unknown>) => {
        const record = Reflect.get(globalThis, 'recordPixelCall') as PixelRecorder;
        void record(...details);
      });
      document.addEventListener('click', (event) => {
        event.preventDefault();
      });
    },
    [cookieChoiceStorageKey, choice] as const,
  );
  await page.clock.install({ time: OFFER_DAY });
  await page.goto('/');
  await page.addScriptTag({ content: metaPixelScript(sampleIdentifier) });
  return calls;
}

type PixelCall = { command: string; details: unknown; name: string };

type PixelRecorder = (...details: ReadonlyArray<unknown>) => Promise<void>;
