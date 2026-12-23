import { expect, test } from '@playwright/test';
import { CookieChoice } from '#source/cookie-consent';
import {
  checkoutClickCount,
  CHECKOUT_HOST,
  heroBuyLink,
  openShop,
  VISITOR_USER_AGENT,
} from '#tests/browser/checkout-click-steps';

test.use({ userAgent: VISITOR_USER_AGENT });

const NEW_TAB_CLICK_COUNT = 2;

test.skip(
  ({ isMobile }) => isMobile,
  'a phone opens a new tab from a long press, which sends no click',
);

test('opening the checkout in a new tab keeps the shop open and sends one event per click', async ({
  context,
  page,
}) => {
  const visit = await openShop(page, CookieChoice.ACCEPTED);
  const shopAddress = page.url();
  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    heroBuyLink(page).click({ modifiers: ['ControlOrMeta'] }),
  ]);
  await newTab.waitForURL((url) => url.hostname === CHECKOUT_HOST);
  const [middleTab] = await Promise.all([
    context.waitForEvent('page'),
    heroBuyLink(page).click({ button: 'middle' }),
  ]);
  await middleTab.waitForURL((url) => url.hostname === CHECKOUT_HOST);
  expect(page.url()).toBe(shopAddress);
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => checkoutClickCount(visit)).toBe(NEW_TAB_CLICK_COUNT);
});
