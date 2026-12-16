import { expect, test } from '@playwright/test';
import {
  checkoutHost,
  heroBuyLink,
  iphoneContext,
  openStoreBeforePostHog,
  tapInTheFirstSeconds,
} from '#tests/browser/checkout-click-steps';

const INSTAGRAM_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.36.84 (iPhone15,3; iOS 18_5; pt_BR; pt; scale=3.00; 1290x2796; 745093447) NW/3';

test.use({ userAgent: INSTAGRAM_USER_AGENT });

test('in the Instagram browser, a tap before PostHog starts sends one beacon to PostHog and opens the checkout', async ({
  page,
}) => {
  const visit = await openStoreBeforePostHog(page);
  await heroBuyLink(page).tap();
  await page.waitForURL((url) => url.hostname === checkoutHost);
  await expect.poll(() => visit.postHogRequests.length).toBe(1);
  const [request] = visit.postHogRequests;
  expect(request?.resourceType()).toBe('beacon');
});

test('in the Instagram browser, a tap before PostHog starts names Instagram and shares the session of the pageview that follows', async ({
  page,
}) => {
  const click = await tapInTheFirstSeconds(page);
  expect(click).toMatchObject({
    ...iphoneContext,
    $raw_user_agent: INSTAGRAM_USER_AGENT,
    $webview_app: 'Instagram',
    $webview_app_version: '389.0.0.36.84',
  });
});
