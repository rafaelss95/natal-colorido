import { expect, test } from '@playwright/test';
import { CookieChoice } from '#source/cookie-consent';
import {
  checkoutClickCount,
  checkoutHost,
  heroBuyLink,
  openStore,
  visitorUserAgent,
} from '#tests/browser/checkout-click-steps';

test.use({ userAgent: visitorUserAgent });

const NEW_TAB_CLICK_COUNT = 2;

test.skip(
  ({ isMobile }) => isMobile,
  'a phone opens a new tab from a long press, which sends no click',
);

test('opening the checkout in a new tab keeps the store open and sends one event per click', async ({
  context,
  page,
}) => {
  const visit = await openStore(page, CookieChoice.ACCEPTED);
  const storeAddress = page.url();
  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    heroBuyLink(page).click({ modifiers: ['ControlOrMeta'] }),
  ]);
  await newTab.waitForURL((url) => url.hostname === checkoutHost);
  const [middleTab] = await Promise.all([
    context.waitForEvent('page'),
    heroBuyLink(page).click({ button: 'middle' }),
  ]);
  await middleTab.waitForURL((url) => url.hostname === checkoutHost);
  expect(page.url()).toBe(storeAddress);
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => checkoutClickCount(visit)).toBe(NEW_TAB_CLICK_COUNT);
});
