import type { BrowserContext, Locator, Page, Request, Route } from '@playwright/test';
import { devices, expect } from '@playwright/test';
import { CHECKOUT_CLICKED_EVENT_NAME } from '#source/checkout-click';
import { CHECKOUT_URL } from '#source/checkout-link';
import { CookieChoice, COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';
import { sessionReplay } from '#source/session-replay';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

enum CheckoutAnswer {
  ON_RELEASE = 'on-release',
  PAGE = 'page',
}

const BEACON_DATA_PREFIX = 'data=';
const BEACON_RECORDER_NAME = 'recordBeacon';
const GZIP_FIRST_BYTE_VALUE = 31;
const GZIP_SECOND_BYTE_VALUE = 139;
const PAGEVIEW_EVENT_NAME = '$pageview';
const PAGEVIEW_TIMEOUT_IN_MILLISECONDS = 15_000;
export const visitorUserAgent = devices['Desktop Chrome'].userAgent;
const CAMPAIGN_SEARCH = '?utm_campaign=natal&utm_content=video-ceia&utm_source=meta&fbclid=abc';
export const checkoutHost = new URL(CHECKOUT_URL).hostname;
const heldImagePattern = /\.(?:avif|jpe?g|png|webp)$/u;
export const iphoneContext = {
  $browser: 'Mobile Safari',
  $device: 'iPhone',
  $device_type: 'Mobile',
  $lib: 'web',
  $os: 'iOS',
} as const;
const postHogLibraryPattern = /\/_astro\/module\.[\w-]+\.js$/u;
const postHogHosts = new Set<string>([
  new URL(sessionReplay.apiHost).hostname,
  new URL(sessionReplay.apiHost).hostname.replace(/^us\./u, 'us-assets.'),
]);
const jsonStartPattern = /^[[{]/u;
const networkProtocols = new Set<string>(['http:', 'https:']);
export const privatePropertyPattern = /clid|referr|url|utm_source|\$set/u;
export const sessionIdentifierPattern =
  /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
const siteHosts = new Set<string>(['127.0.0.1', 'localhost']);

export async function openStore(
  page: Page,
  choice: CookieChoice | null,
  search = CAMPAIGN_SEARCH,
): Promise<StoreVisit> {
  const visit = await watchedVisit(page, CheckoutAnswer.PAGE);
  await page.addInitScript(
    ([key, value]) => {
      if (value != null) {
        localStorage.setItem(key, value);
      }
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
  const postHogStarted =
    choice === CookieChoice.ACCEPTED
      ? page.waitForRequest((request) => isPostHogRequest(request))
      : null;
  await page.goto(`${pixelPreviewAddress}/${search}`);
  await postHogStarted;
  return visit;
}

export async function openStoreBeforePostHog(page: Page): Promise<StoreVisit> {
  const visit = await watchedVisit(page, CheckoutAnswer.PAGE);
  await page.route(heldImagePattern, () => null);
  await acceptCookies(page);
  await page.goto(`${pixelPreviewAddress}/${CAMPAIGN_SEARCH}`, { waitUntil: 'domcontentloaded' });
  return visit;
}

export async function checkoutClickCount(visit: StoreVisit): Promise<number> {
  const clicks = await checkoutClicks(visit);
  return clicks.length;
}

export function checkoutClicks(visit: StoreVisit): Promise<ReadonlyArray<EventProperties>> {
  return eventsNamed(visit, CHECKOUT_CLICKED_EVENT_NAME);
}

export async function clickWhilePostHogLoads(page: Page): Promise<EventProperties> {
  const visit = await watchedVisit(page, CheckoutAnswer.ON_RELEASE);
  await page.route(postHogLibraryPattern, (route) => {
    visit.heldLibraries.push(route);
  });
  await acceptCookies(page);
  const libraryRequested = page.waitForRequest(postHogLibraryPattern);
  await page.goto(`${pixelPreviewAddress}/${CAMPAIGN_SEARCH}`);
  await libraryRequested;
  const click = heroBuyLink(page).click();
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
  await Promise.all(visit.heldLibraries.map((route) => route.fallback()));
  return followTheVisit(page, visit, click);
}

export async function tapInTheFirstSeconds(page: Page): Promise<EventProperties> {
  const visit = await watchedVisit(page, CheckoutAnswer.ON_RELEASE);
  await acceptCookies(page);
  await page.goto(`${pixelPreviewAddress}/${CAMPAIGN_SEARCH}`, { waitUntil: 'domcontentloaded' });
  await heroBuyLink(page).tap({ trial: true });
  await page.waitForLoadState('load');
  const tap = heroBuyLink(page).tap();
  await expect.poll(() => checkoutClickCount(visit)).toBe(1);
  return followTheVisit(page, visit, tap);
}

async function acceptCookies(page: Page): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [COOKIE_CHOICE_STORAGE_KEY, CookieChoice.ACCEPTED] as const,
  );
}

async function answerCheckout(route: Route): Promise<void> {
  await route.fulfill({ body: '<title>Checkout</title>', contentType: 'text/html' });
}

async function followTheVisit(
  page: Page,
  visit: StoreVisit,
  press: Promise<void>,
): Promise<EventProperties> {
  await expect
    .poll(() => pageviewCount(visit), { timeout: PAGEVIEW_TIMEOUT_IN_MILLISECONDS })
    .toBe(1);
  const [click = {}] = await checkoutClicks(visit);
  const [pageview] = await eventsNamed(visit, PAGEVIEW_EVENT_NAME);
  const { cta_location: _location, ...visitProperties } = click;
  expect(visitProperties).not.toHaveProperty('$insert_id');
  expect(visitProperties.$session_id).toMatch(sessionIdentifierPattern);
  expect(pageview).toMatchObject(visitProperties);
  await Promise.all(visit.heldCheckouts.map((route) => answerCheckout(route)));
  await press;
  await page.waitForURL((url) => url.hostname === checkoutHost);
  expect(await checkoutClickCount(visit)).toBe(1);
  return click;
}

async function pageviewCount(visit: StoreVisit): Promise<number> {
  const pageviews = await eventsNamed(visit, PAGEVIEW_EVENT_NAME);
  return pageviews.length;
}

function bodyText(body: Buffer | null): Promise<string> | string {
  if (body == null) {
    return '';
  }
  const [firstByte, secondByte] = body;
  if (firstByte === GZIP_FIRST_BYTE_VALUE && secondByte === GZIP_SECOND_BYTE_VALUE) {
    const stream = new Blob([new Uint8Array(body)])
      .stream()
      .pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
  }
  const text = body.toString();
  const unwrapped = text.startsWith(BEACON_DATA_PREFIX)
    ? decodeURIComponent(text.slice(BEACON_DATA_PREFIX.length))
    : text;
  return jsonStartPattern.test(unwrapped) ? unwrapped : Buffer.from(unwrapped, 'base64').toString();
}

async function eventsNamed(
  visit: StoreVisit,
  eventName: string,
): Promise<ReadonlyArray<EventProperties>> {
  const bodies = [
    visit.postHogRequests.map((request) => request.postDataBuffer()),
    visit.beaconBodies.map((body) => Buffer.from(body, 'base64')),
  ].flat();
  const events = await Promise.all(bodies.map((body) => sentEvents(body)));
  const eventIdentifiers = new Set<string>();
  const found: EventProperties[] = [];
  for (const { event, properties, uuid } of events.flat()) {
    if (event !== eventName || (uuid != null && eventIdentifiers.has(uuid))) {
      continue;
    }
    if (uuid != null) {
      eventIdentifiers.add(uuid);
    }
    found.push(properties);
  }
  return found;
}

export function heroBuyLink(page: Page): Locator {
  return page.locator('[data-part="hero"] [data-part="buy-button"]');
}

function isPostHogRequest(request: Request): boolean {
  return postHogHosts.has(new URL(request.url()).hostname);
}

async function recordBeacons(page: Page, visit: StoreVisit): Promise<void> {
  await page.exposeBinding(BEACON_RECORDER_NAME, (_source, body: string) => {
    visit.beaconBodies.push(body);
  });
  await page.addInitScript((recorderName) => {
    const send = Navigator.prototype.sendBeacon;
    const record = async (data: BodyInit | null | undefined): Promise<void> => {
      if (!(data instanceof Blob)) {
        return;
      }
      const bytes = new Uint8Array(await data.arrayBuffer());
      let binary = '';
      for (const byte of bytes) {
        binary += String.fromCodePoint(byte);
      }
      await (globalThis as unknown as BeaconRecorders)[recorderName]?.(btoa(binary));
    };
    Navigator.prototype.sendBeacon = function sendBeacon(
      this: Navigator,
      address: string | URL,
      data?: BodyInit | null,
    ): boolean {
      void record(data);
      return send.call(this, address, data);
    };
  }, BEACON_RECORDER_NAME);
}

async function routeOutside(context: BrowserContext, visit: StoreVisit): Promise<void> {
  await context.route(
    (url) => networkProtocols.has(url.protocol) && !siteHosts.has(url.hostname),
    async (route) => {
      const request = route.request();
      const { hostname } = new URL(request.url());
      if (postHogHosts.has(hostname)) {
        visit.postHogRequests.push(request);
        await route.fulfill({ body: '{}', contentType: 'application/json' });
        return;
      }
      if (hostname === checkoutHost && visit.checkoutAnswer === CheckoutAnswer.ON_RELEASE) {
        visit.heldCheckouts.push(route);
        return;
      }
      if (hostname === checkoutHost) {
        await answerCheckout(route);
        return;
      }
      await route.abort();
    },
  );
}

async function sentEvents(body: Buffer | null): Promise<ReadonlyArray<SentEvent>> {
  try {
    const payload: unknown = JSON.parse(await bodyText(body));
    return eventList(payload).filter((event) => isSentEvent(event));
  } catch {
    return [];
  }
}

function eventList(payload: unknown): ReadonlyArray<unknown> {
  if (Array.isArray(payload)) {
    return payload;
  }
  return isBatch(payload) ? payload.batch : [payload];
}

function isBatch(value: unknown): value is SentBatch {
  return (
    typeof value === 'object' && value != null && 'batch' in value && Array.isArray(value.batch)
  );
}

function isSentEvent(value: unknown): value is SentEvent {
  return typeof value === 'object' && value != null && 'event' in value && 'properties' in value;
}

async function watchedVisit(page: Page, checkoutAnswer: CheckoutAnswer): Promise<StoreVisit> {
  const visit: StoreVisit = {
    beaconBodies: [],
    checkoutAnswer,
    heldCheckouts: [],
    heldLibraries: [],
    postHogRequests: [],
  };
  await routeOutside(page.context(), visit);
  await recordBeacons(page, visit);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => null });
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  });
  return visit;
}

type BeaconRecorders = Readonly<Record<string, ((body: string) => Promise<void>) | undefined>>;

export type EventProperties = Readonly<Record<string, unknown>>;

type SentBatch = { batch: ReadonlyArray<unknown> };

type SentEvent = { event: string; properties: EventProperties; uuid?: string };

export type StoreVisit = {
  beaconBodies: string[];
  checkoutAnswer: CheckoutAnswer;
  heldCheckouts: Route[];
  heldLibraries: Route[];
  postHogRequests: Request[];
};
