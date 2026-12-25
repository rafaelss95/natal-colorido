import type { CaptureResult } from 'posthog-js';
import { expect, test } from 'vitest';
import {
  CHECKOUT_CLICKED_EVENT_NAME,
  checkoutClickProperties,
  earlyCheckoutClickBeacon,
  withoutPrivateCheckoutDetails,
} from '#source/checkout-click';
import { CheckoutLocation } from '#source/checkout-location';
import { isRecord, textAt, valueAt } from '#source/json-values';

const CHECKOUT_ADDRESS = 'https://pay.kiwify.com.br/abc';
const CLICK_TIME = new Date('2026-12-15T21:00:00-03:00');
const earlyClick = {
  apiHost: 'https://us.i.posthog.com',
  context: {
    $browser: 'Mobile Safari',
    $device_type: 'Mobile',
    $lib: 'web',
    $os: 'iOS',
    $screen_width: 393,
    $webview_app: 'Instagram',
  },
  eventIdentifier: 'event',
  projectKey: 'key',
  properties: {
    checkout_location: CheckoutLocation.MOBILE_BAR,
    utm_campaign: 'natal',
    utm_content: 'promoção',
  },
  sessionIdentifier: '01a2803a-1aeb-7c3d-8e4f-5a6b7c8d9e0f',
  timestamp: '2026-12-16T17:51:00.000Z',
  visitorIdentifier: 'visitor',
};

function beaconEvent(body: string): CaptureResult {
  const decoded = decodedBeacon(body);
  const properties = valueAt(decoded, ['properties']);
  return {
    event: textAt(decoded, ['event']) ?? '',
    properties: isRecord(properties) ? { ...properties } : {},
    uuid: textAt(decoded, ['uuid']) ?? '',
  };
}

function decodedBeacon(body: string): unknown {
  const bytes = Uint8Array.from(atob(body), (character) => character.codePointAt(0) ?? 0);
  return JSON.parse(new TextDecoder().decode(bytes));
}

test('the click carries its location and only the campaign and ad names', () => {
  const address = `${CHECKOUT_ADDRESS}?src=site&utm_campaign=natal&utm_content=video-ceia&utm_source=meta&fbclid=abc&sck=0f`;
  expect(checkoutClickProperties(address, CheckoutLocation.HERO)).toStrictEqual({
    checkout_location: CheckoutLocation.HERO,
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
  ).toStrictEqual({ checkout_location: CheckoutLocation.FINAL });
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
      checkout_location: CheckoutLocation.HERO,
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
  expect(withoutPrivateCheckoutDetails(event)).toStrictEqual({
    event: CHECKOUT_CLICKED_EVENT_NAME,
    properties: {
      $browser: 'Chrome',
      $pathname: '/',
      $session_id: 'session',
      checkout_location: CheckoutLocation.HERO,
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

test('a click before PostHog starts goes to the capture endpoint with the click, the device, and the session', () => {
  const { address, body } = earlyCheckoutClickBeacon(earlyClick);
  expect(address).toBe('https://us.i.posthog.com/e/?compression=base64');
  expect(decodedBeacon(body)).toStrictEqual({
    event: CHECKOUT_CLICKED_EVENT_NAME,
    properties: {
      $browser: 'Mobile Safari',
      $device_type: 'Mobile',
      $lib: 'web',
      $os: 'iOS',
      $process_person_profile: false,
      $screen_width: 393,
      $session_id: '01a2803a-1aeb-7c3d-8e4f-5a6b7c8d9e0f',
      $webview_app: 'Instagram',
      checkout_location: CheckoutLocation.MOBILE_BAR,
      distinct_id: 'visitor',
      token: 'key',
      utm_campaign: 'natal',
      utm_content: 'promoção',
    },
    timestamp: '2026-12-16T17:51:00.000Z',
    uuid: 'event',
  });
});

test('a click before PostHog starts carries nothing that the filter of PostHog clicks would drop', () => {
  const event = beaconEvent(earlyCheckoutClickBeacon(earlyClick).body);
  expect(withoutPrivateCheckoutDetails(event).properties).toStrictEqual(event.properties);
});
