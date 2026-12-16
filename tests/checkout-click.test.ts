import { expect, test } from 'vitest';
import {
  checkoutClickedEventName,
  checkoutClickProperties,
  withoutPrivateCheckoutDetails,
} from '#source/checkout-click';
import { CheckoutLocation } from '#source/checkout-location';

const checkoutAddress = 'https://pay.kiwify.com.br/abc';
const clickTime = new Date('2026-12-15T21:00:00-03:00');

test('the click carries its location and only the campaign and ad names', () => {
  const address = `${checkoutAddress}?src=site&utm_campaign=natal&utm_content=video-ceia&utm_source=meta&fbclid=abc&sck=0f`;
  expect(checkoutClickProperties(address, CheckoutLocation.HERO)).toEqual({
    cta_location: CheckoutLocation.HERO,
    utm_campaign: 'natal',
    utm_content: 'video-ceia',
  });
});

test('a visit without campaign names sends only the location', () => {
  expect(
    checkoutClickProperties(`${checkoutAddress}?src=site&utm_campaign=%20`, CheckoutLocation.FINAL),
  ).toEqual({ cta_location: CheckoutLocation.FINAL });
});

test('the click event drops addresses, click ids, and person properties', () => {
  const event = {
    $set: { email: 'pessoa@example.com' },
    $set_once: { $initial_fbclid: 'abc' },
    event: checkoutClickedEventName,
    properties: {
      $browser: 'Chrome',
      $current_url: 'https://natalcolorido.com.br/?fbclid=abc',
      $initial_referrer: 'https://l.facebook.com/',
      $pathname: '/',
      $referrer: 'https://l.facebook.com/l.php?u=x',
      $session_entry_gclid: 'g',
      $session_entry_url: 'https://natalcolorido.com.br/?fbclid=abc',
      $session_id: 'session',
      cta_location: CheckoutLocation.HERO,
      distinct_id: 'device',
      fbclid: 'abc',
      gclid: 'g',
      msclkid: 'm',
      token: 'key',
      utm_campaign: 'natal',
      utm_source: 'meta',
    },
    timestamp: clickTime,
    uuid: 'event',
  };
  expect(withoutPrivateCheckoutDetails(event)).toEqual({
    event: checkoutClickedEventName,
    properties: {
      $browser: 'Chrome',
      $pathname: '/',
      $session_id: 'session',
      cta_location: CheckoutLocation.HERO,
      distinct_id: 'device',
      token: 'key',
      utm_campaign: 'natal',
    },
    timestamp: clickTime,
    uuid: 'event',
  });
  const { timestamp: _clickTime, ...eventWithoutTime } = event;
  expect(withoutPrivateCheckoutDetails(eventWithoutTime)).not.toHaveProperty('timestamp');
});

test('other events pass through unchanged', () => {
  const pageview = { event: '$pageview', properties: { $current_url: 'https://x/' }, uuid: 'page' };
  expect(withoutPrivateCheckoutDetails(pageview)).toBe(pageview);
});
