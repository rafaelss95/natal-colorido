import { expect, test } from '@playwright/test';
import { CheckoutLocation } from '#source/checkout-location';
import { CookieChoice, COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';
import { sessionReplay } from '#source/session-replay';
import {
  checkoutClickCount,
  checkoutClicks,
  CHECKOUT_HOST,
  heroBuyLink,
  openShop,
  openShopBeforePostHog,
  PRIVATE_PROPERTY_PATTERN,
  SESSION_IDENTIFIER_PATTERN,
  VISITOR_USER_AGENT,
  clickWhilePostHogLoads,
  clickThroughToCheckout,
} from '#tests/browser/checkout-click-steps';
import { PIXEL_PREVIEW_ADDRESS } from '#tests/browser/pixel-preview';

const earlyClickPropertyNames = [
  '$browser',
  '$browser_language',
  '$browser_language_prefix',
  '$device_type',
  '$host',
  '$lib',
  '$os',
  '$os_version',
  '$pathname',
  '$process_person_profile',
  '$raw_user_agent',
  '$screen_height',
  '$screen_width',
  '$session_id',
  '$timezone',
  '$viewport_height',
  '$viewport_width',
  'checkout_location',
  'distinct_id',
  'token',
  'utm_campaign',
  'utm_content',
] as const;

test.use({ userAgent: VISITOR_USER_AGENT });

test('with consent, a buy click sends checkout_clicked once with the campaign and the ad', async ({
  page,
}) => {
  const visit = await openShop(page, CookieChoice.ACCEPTED);
  const properties = await clickThroughToCheckout(page, visit);
  expect(properties).toMatchObject({
    checkout_location: CheckoutLocation.HERO,
    utm_campaign: 'natal',
    utm_content: 'video-ceia',
  });
  expect(
    Object.keys(properties ?? {}).filter((name) => PRIVATE_PROPERTY_PATTERN.test(name)),
  ).toEqual([]);
});

test('a click before PostHog starts still sends checkout_clicked once, with the click, the device, and the session', async ({
  page,
}) => {
  const visit = await openShopBeforePostHog(page);
  const properties = await clickThroughToCheckout(page, visit);
  expect(Object.keys(properties ?? {}).toSorted()).toEqual(earlyClickPropertyNames);
  expect(properties).toMatchObject({
    $browser: 'Chrome',
    $device_type: 'Desktop',
    $lib: 'web',
    $os: 'Windows',
    $pathname: '/',
    $process_person_profile: false,
    $raw_user_agent: VISITOR_USER_AGENT,
    $session_id: expect.stringMatching(SESSION_IDENTIFIER_PATTERN),
    $timezone: 'America/Sao_Paulo',
    checkout_location: CheckoutLocation.HERO,
    distinct_id: expect.any(String),
    token: sessionReplay.projectKey,
    utm_campaign: 'natal',
    utm_content: 'video-ceia',
  });
  expect(visit.postHogRequests).toHaveLength(1);
});

test('a click before PostHog starts shares its session, its visitor, and its device with the pageview PostHog sends next', async ({
  page,
}) => {
  const click = await clickWhilePostHogLoads(page);
  expect(click).toMatchObject({ $browser: 'Chrome', checkout_location: CheckoutLocation.HERO });
});

test('with consent and no campaign, the click sends only where it happened', async ({ page }) => {
  const visit = await openShop(page, CookieChoice.ACCEPTED, '');
  const properties = await clickThroughToCheckout(page, visit);
  expect(properties).toMatchObject({ checkout_location: CheckoutLocation.HERO });
  expect(properties).not.toHaveProperty('utm_campaign');
  expect(properties).not.toHaveProperty('utm_content');
});

test('a keyboard press on a buy link opens the checkout and sends one event', async ({ page }) => {
  const visit = await openShop(page, CookieChoice.ACCEPTED);
  await heroBuyLink(page).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL((url) => url.hostname === CHECKOUT_HOST);
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
});

for (const choice of [null, CookieChoice.REFUSED] as const) {
  test(`with the cookie choice ${choice ?? 'still open'}, the buy link opens the checkout and nothing reaches PostHog`, async ({
    page,
  }) => {
    const visit = await openShop(page, choice);
    await heroBuyLink(page).click();
    await page.waitForURL((url) => url.hostname === CHECKOUT_HOST);
    expect(new URL(page.url()).searchParams.get('utm_content')).toBe('video-ceia');
    expect(visit.postHogRequests).toEqual([]);
  });
}

test('after the consent is taken back in another tab, the buy link opens the checkout without the event', async ({
  context,
  page,
}) => {
  const visit = await openShop(page, CookieChoice.ACCEPTED);
  const otherTab = await context.newPage();
  await otherTab.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [COOKIE_CHOICE_STORAGE_KEY, CookieChoice.REFUSED] as const,
  );
  await otherTab.goto(`${PIXEL_PREVIEW_ADDRESS}/`);
  await otherTab.close();
  await heroBuyLink(page).click();
  await page.waitForURL((url) => url.hostname === CHECKOUT_HOST);
  expect(await checkoutClicks(visit)).toEqual([]);
});
