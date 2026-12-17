import { expect, test } from '@playwright/test';
import {
  checkoutHost,
  heroBuyLink,
  iphoneContext,
  openInNewTabBeforePostHog,
  openStore,
  openStoreBeforePostHog,
  tapBeforePostHog,
} from '#tests/browser/checkout-click-steps';

test('on an iPhone, a tap before PostHog starts sends one beacon to PostHog and opens the checkout', async ({
  page,
}) => {
  const visit = await openStoreBeforePostHog(page);
  await heroBuyLink(page).tap();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => visit.postHogRequests.length).toBe(1);
  const [request] = visit.postHogRequests;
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
  const visit = await openStore(page, null);
  await heroBuyLink(page).tap();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  expect(new URL(page.url()).searchParams.get('utm_campaign')).toBe('natal');
  expect(visit.postHogRequests).toEqual([]);
});
