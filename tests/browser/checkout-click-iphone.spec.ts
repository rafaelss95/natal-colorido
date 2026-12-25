import { expect, test } from '@playwright/test';
import {
  CHECKOUT_HOST,
  heroBuyLink,
  iphoneContext,
  openInNewTabBeforePostHog,
  openShop,
  tapBeforePostHog,
  tapThroughToCheckout,
} from '#tests/browser/checkout-click-steps';

test('on an iPhone, a tap before PostHog starts sends one beacon to PostHog and opens the checkout', async ({
  page,
}) => {
  const request = await tapThroughToCheckout(page);
  expect(request?.resourceType()).toBe('beacon');
  expect(new URL(request?.url() ?? '').pathname).toBe('/e/');
  expect(new URL(page.url()).searchParams.get('utm_content')).toBe('video-ceia');
});

test('on an iPhone, a tap before PostHog starts carries the iPhone and a session', async ({
  page,
}) => {
  const click = await tapBeforePostHog(page);
  expect(click).toMatchObject(iphoneContext);
  expect(click).not.toHaveProperty('$webview_app');
});

test('in WebKit, a click that opens the checkout in a new tab before PostHog starts shares its session, its visitor, and its device with the pageview PostHog sends next', async ({
  page,
}) => {
  const click = await openInNewTabBeforePostHog(page);
  expect(click).toMatchObject(iphoneContext);
});

test('on an iPhone without consent, a tap opens the checkout and nothing reaches PostHog', async ({
  page,
}) => {
  const visit = await openShop(page, null);
  await heroBuyLink(page).tap();
  await page.waitForURL((url) => url.hostname === CHECKOUT_HOST);
  expect(new URL(page.url()).searchParams.get('utm_campaign')).toBe('natal');
  expect(visit.postHogRequests).toStrictEqual([]);
});
