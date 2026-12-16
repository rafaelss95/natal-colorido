import { expect, test } from 'vitest';
import {
  CHECKOUT_CLICKED_EVENT_NAME,
  checkoutClickProperties,
  earlyCheckoutClickBeacon,
  withoutPrivateCheckoutDetails,
} from '#source/checkout-click';
import { CheckoutLocation } from '#source/checkout-location';

const CHECKOUT_ADDRESS = 'https://pay.kiwify.com.br/abc';
const CLICK_TIME = new Date('2026-12-15T21:00:00-03:00');
const earlyClick = {
  apiHost: 'https://us.i.posthog.com',
  eventIdentifier: 'event',
  projectKey: 'key',
  properties: {
    cta_location: CheckoutLocation.MOBILE_BAR,
    utm_campaign: 'natal',
    utm_content: 'promoção',
  },
  timestamp: '2026-12-16T17:51:00.000Z',
  visitorIdentifier: 'visitor',
};

function decodedBeacon(body: string): unknown {
  const bytes = Uint8Array.from(atob(body), (character) => character.codePointAt(0) ?? 0);
  return JSON.parse(new TextDecoder().decode(bytes));
}

test('the click carries its location and only the campaign and ad names', () => {
  const address = `${CHECKOUT_ADDRESS}?src=site&utm_campaign=natal&utm_content=video-ceia&utm_source=meta&fbclid=abc&sck=0f`;
  expect(checkoutClickProperties(address, CheckoutLocation.HERO)).toEqual({
    cta_location: CheckoutLocation.HERO,
    utm_campaign: 'natal',
    utm_content: 'video-ceia',
  });
});

test('a visit without campaign names sends only the location', () => {
  expect(
    checkoutClickProperties(
      `${CHECKOUT_ADDRESS}?src=site&utm_campaign=%20`,
      CheckoutLocation.FINAL,
    ),
  ).toEqual({ cta_location: CheckoutLocation.FINAL });
});

test('the click event drops addresses, click ids, and person properties', () => {
  const event = {
    $set: { email: 'pessoa@example.com' },
    $set_once: { $initial_fbclid: 'abc' },
    event: CHECKOUT_CLICKED_EVENT_NAME,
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
    timestamp: CLICK_TIME,
    uuid: 'event',
  };
  expect(withoutPrivateCheckoutDetails(event)).toEqual({
    event: CHECKOUT_CLICKED_EVENT_NAME,
    properties: {
      $browser: 'Chrome',
      $pathname: '/',
      $session_id: 'session',
      cta_location: CheckoutLocation.HERO,
      distinct_id: 'device',
      token: 'key',
      utm_campaign: 'natal',
    },
    timestamp: CLICK_TIME,
    uuid: 'event',
  });
  const { timestamp: _clickTime, ...eventWithoutTime } = event;
  expect(withoutPrivateCheckoutDetails(eventWithoutTime)).not.toHaveProperty('timestamp');
});

test('other events pass through unchanged', () => {
  const pageview = { event: '$pageview', properties: { $current_url: 'https://x/' }, uuid: 'page' };
  expect(withoutPrivateCheckoutDetails(pageview)).toBe(pageview);
});

test('a click before PostHog starts goes to the capture endpoint with only the click details', () => {
  const { address, body } = earlyCheckoutClickBeacon(earlyClick);
  expect(address).toBe('https://us.i.posthog.com/e/?compression=base64');
  expect(decodedBeacon(body)).toEqual({
    event: CHECKOUT_CLICKED_EVENT_NAME,
    properties: {
      $process_person_profile: false,
      cta_location: CheckoutLocation.MOBILE_BAR,
      distinct_id: 'visitor',
      token: 'key',
      utm_campaign: 'natal',
      utm_content: 'promoção',
    },
    timestamp: '2026-12-16T17:51:00.000Z',
    uuid: 'event',
  });
});
