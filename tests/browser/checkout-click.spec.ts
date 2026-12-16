import { expect, test } from '@playwright/test';
import { CheckoutLocation } from '#source/checkout-location';
import { CookieChoice, cookieChoiceStorageKey } from '#source/cookie-consent';
import {
  checkoutClickCount,
  checkoutClicks,
  checkoutHost,
  heroBuyLink,
  openStore,
  privatePropertyPattern,
  visitorUserAgent,
} from '#tests/browser/checkout-click-steps';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

test.use({ userAgent: visitorUserAgent });

test('with consent, a buy click sends checkout_clicked once with the campaign and the ad', async ({
  page,
}) => {
  const visit = await openStore(page, CookieChoice.ACCEPTED);
  await heroBuyLink(page).click();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
  const [properties] = await checkoutClicks(visit);
  expect(properties).toMatchObject({
    cta_location: CheckoutLocation.HERO,
    utm_campaign: 'natal',
    utm_content: 'video-ceia',
  });
  expect(Object.keys(properties ?? {}).filter((name) => privatePropertyPattern.test(name))).toEqual(
    [],
  );
});

test('with consent and no campaign, the click sends only where it happened', async ({ page }) => {
  const visit = await openStore(page, CookieChoice.ACCEPTED, '');
  await heroBuyLink(page).click();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
  const [properties] = await checkoutClicks(visit);
  expect(properties).toMatchObject({ cta_location: CheckoutLocation.HERO });
  expect(properties).not.toHaveProperty('utm_campaign');
  expect(properties).not.toHaveProperty('utm_content');
});

test('a keyboard press on a buy link opens the checkout and sends one event', async ({ page }) => {
  const visit = await openStore(page, CookieChoice.ACCEPTED);
  await heroBuyLink(page).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
});

for (const choice of [null, CookieChoice.REFUSED] as const) {
  test(`with the cookie choice ${choice ?? 'still open'}, the buy link opens the checkout and nothing reaches PostHog`, async ({
    page,
  }) => {
    const visit = await openStore(page, choice);
    await heroBuyLink(page).click();
    await page.waitForURL((url) => url.hostname === checkoutHost);
    expect(new URL(page.url()).searchParams.get('utm_content')).toBe('video-ceia');
    expect(visit.postHogRequests).toEqual([]);
  });
}

test('after the consent is taken back in another tab, the buy link opens the checkout without the event', async ({
  context,
  page,
}) => {
  const visit = await openStore(page, CookieChoice.ACCEPTED);
  const otherTab = await context.newPage();
  await otherTab.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [cookieChoiceStorageKey, CookieChoice.REFUSED] as const,
  );
  await otherTab.goto(`${pixelPreviewAddress}/`);
  await otherTab.close();
  await heroBuyLink(page).click();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  expect(await checkoutClicks(visit)).toEqual([]);
});
