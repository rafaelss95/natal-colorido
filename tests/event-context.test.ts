import { expect, test } from 'vitest';
import { CHECKOUT_CLICKED_EVENT_NAME, withoutPrivateCheckoutDetails } from '#source/checkout-click';
import { eventContext } from '#source/event-context';

const ANDROID_DESKTOP_SITE_USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36';
const CHROME_IPHONE_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/138.0.7204.156 Mobile/15E148 Safari/604.1';
const INSTAGRAM_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 389.0.0.36.84 (iPhone15,3; iOS 18_5; pt_BR; pt; scale=3.00; 1290x2796; 745093447) NW/3';
const LONG_USER_AGENT_LENGTH = 1200;
const MAXIMUM_USER_AGENT_LENGTH = 1000;
const TABLET_PIXEL_RATIO = 2;
const TABLET_SCREEN_HEIGHT_IN_PIXELS = 1600;
const TABLET_SCREEN_WIDTH_IN_PIXELS = 2560;
const iphone = {
  devicePixelRatio: 3,
  host: 'natalcolorido.com.br',
  isBrave: false,
  language: 'pt-BR',
  pathname: '/',
  screenHeight: 852,
  screenWidth: 393,
  timeZone: 'America/Sao_Paulo',
  touchPointCount: 5,
  userAgent: INSTAGRAM_USER_AGENT,
  userAgentPlatform: '',
  vendor: 'Apple Computer, Inc.',
  viewportHeight: 659,
  viewportWidth: 393,
} as const;
const androidTablet = {
  ...iphone,
  devicePixelRatio: TABLET_PIXEL_RATIO,
  screenHeight: TABLET_SCREEN_HEIGHT_IN_PIXELS,
  screenWidth: TABLET_SCREEN_WIDTH_IN_PIXELS,
  userAgent: ANDROID_DESKTOP_SITE_USER_AGENT,
  userAgentPlatform: 'Android',
  vendor: 'Google Inc.',
} as const;

test('an iPhone in the Instagram browser reads as the PostHog SDK reads it', () => {
  expect(eventContext(iphone)).toEqual({
    $browser: 'Mobile Safari',
    $browser_language: 'pt-BR',
    $browser_language_prefix: 'pt',
    $device: 'iPhone',
    $device_type: 'Mobile',
    $host: 'natalcolorido.com.br',
    $lib: 'web',
    $os: 'iOS',
    $os_version: '18.5.0',
    $pathname: '/',
    $raw_user_agent: INSTAGRAM_USER_AGENT,
    $screen_height: 852,
    $screen_width: 393,
    $timezone: 'America/Sao_Paulo',
    $viewport_height: 659,
    $viewport_width: 393,
    $webview_app: 'Instagram',
    $webview_app_version: '389.0.0.36.84',
  });
});

test('every property of the context passes the filter that PostHog clicks go through', () => {
  const context = eventContext(iphone);
  const click = { event: CHECKOUT_CLICKED_EVENT_NAME, properties: context, uuid: 'event' };
  expect(withoutPrivateCheckoutDetails(click).properties).toEqual(context);
});

test('the iPhone Chrome keeps its own browser name and no app', () => {
  const context = eventContext({ ...iphone, userAgent: CHROME_IPHONE_USER_AGENT });
  expect(context).toMatchObject({ $browser: 'Chrome iOS', $device_type: 'Mobile', $os: 'iOS' });
  expect(context).not.toHaveProperty('$webview_app');
  expect(context).not.toHaveProperty('$webview_app_version');
});

test('an Android tablet that asks for the desktop site still counts as a tablet', () => {
  expect(eventContext(androidTablet)).toMatchObject({
    $browser: 'Chrome',
    $device_type: 'Tablet',
    $os: 'Linux',
  });
  expect(
    eventContext({ ...androidTablet, touchPointCount: 0, userAgentPlatform: 'Linux' }),
  ).toMatchObject({ $device_type: 'Desktop' });
});

test('a Brave browser, which hides from the user agent, is named from its own hint', () => {
  expect(eventContext({ ...androidTablet, isBrave: true })).toMatchObject({ $browser: 'Brave' });
});

test('a value the browser does not give is left out instead of sent empty', () => {
  const context = eventContext({ ...iphone, language: '', userAgent: '', vendor: '' });
  for (const name of [
    '$browser',
    '$browser_language',
    '$browser_language_prefix',
    '$device',
    '$os',
    '$os_version',
    '$raw_user_agent',
  ] as const) {
    expect(context).not.toHaveProperty(name);
  }
  expect(context).toMatchObject({ $device_type: 'Desktop', $lib: 'web' });
});

test('a very long user agent is cut where the SDK cuts it', () => {
  const userAgent = `${INSTAGRAM_USER_AGENT} ${'x'.repeat(LONG_USER_AGENT_LENGTH)}`;
  const rawUserAgent = String(eventContext({ ...iphone, userAgent }).$raw_user_agent);
  expect(rawUserAgent).toHaveLength(MAXIMUM_USER_AGENT_LENGTH);
  expect(rawUserAgent.endsWith('...')).toBe(true);
  expect(userAgent.startsWith(rawUserAgent.slice(0, -'...'.length))).toBe(true);
});
