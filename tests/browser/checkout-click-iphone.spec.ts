import { devices, expect, test } from '@playwright/test';
import {
  checkoutHost,
  heroBuyLink,
  openStore,
  openStoreBeforePostHog,
} from '#tests/browser/checkout-click-steps';

const INSTAGRAM_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.36.84 (iPhone15,3; iOS 18_5; pt_BR; pt; scale=3.00; 1290x2796; 745093447) NW/3';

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

test('in the Instagram browser, a tap before PostHog starts sends one beacon to PostHog and opens the checkout', async ({
  browser,
}) => {
  const context = await browser.newContext({
    ...devices['iPhone 15'],
    userAgent: INSTAGRAM_USER_AGENT,
  });
  const page = await context.newPage();
  const visit = await openStoreBeforePostHog(page);
  await heroBuyLink(page).tap();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => visit.postHogRequests.length).toBe(1);
  const [request] = visit.postHogRequests;
  expect(request?.resourceType()).toBe('beacon');
  await context.close();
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
