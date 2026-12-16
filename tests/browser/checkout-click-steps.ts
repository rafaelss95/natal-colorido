import type { BrowserContext, Locator, Page, Request } from '@playwright/test';
import { devices } from '@playwright/test';
import { CHECKOUT_CLICKED_EVENT_NAME } from '#source/checkout-click';
import { CHECKOUT_URL } from '#source/checkout-link';
import { CookieChoice, COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';
import { sessionReplay } from '#source/session-replay';
import { pixelPreviewAddress } from '#tests/browser/pixel-preview';

const BEACON_DATA_PREFIX = 'data=';
const GZIP_FIRST_BYTE_VALUE = 31;
const GZIP_SECOND_BYTE_VALUE = 139;
export const visitorUserAgent = devices['Desktop Chrome'].userAgent;
const CAMPAIGN_SEARCH = '?utm_campaign=natal&utm_content=video-ceia&utm_source=meta&fbclid=abc';
export const checkoutHost = new URL(CHECKOUT_URL).hostname;
const heldImagePattern = /\.(?:avif|jpe?g|png|webp)$/u;
const postHogHosts = new Set<string>([
  new URL(sessionReplay.apiHost).hostname,
  new URL(sessionReplay.apiHost).hostname.replace(/^us\./u, 'us-assets.'),
]);
const jsonStartPattern = /^[[{]/u;
export const privatePropertyPattern = /clid|referr|url|utm_source|\$set/u;
const siteHosts = new Set<string>(['127.0.0.1', 'localhost']);

export async function openStore(
  page: Page,
  choice: CookieChoice | null,
  search = CAMPAIGN_SEARCH,
): Promise<StoreVisit> {
  const visit: StoreVisit = { postHogRequests: [] };
  await routeOutside(page.context(), visit);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => null });
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  });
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
  const visit: StoreVisit = { postHogRequests: [] };
  await routeOutside(page.context(), visit);
  await page.route(heldImagePattern, () => null);
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [COOKIE_CHOICE_STORAGE_KEY, CookieChoice.ACCEPTED] as const,
  );
  await page.goto(`${pixelPreviewAddress}/${CAMPAIGN_SEARCH}`, { waitUntil: 'domcontentloaded' });
  return visit;
}

export async function checkoutClickCount(visit: StoreVisit): Promise<number> {
  const clicks = await checkoutClicks(visit);
  return clicks.length;
}

export async function checkoutClicks(
  visit: StoreVisit,
): Promise<ReadonlyArray<Readonly<Record<string, unknown>>>> {
  const events = await Promise.all(visit.postHogRequests.map((request) => sentEvents(request)));
  const clicks: Readonly<Record<string, unknown>>[] = [];
  for (const { event, properties } of events.flat()) {
    if (event !== CHECKOUT_CLICKED_EVENT_NAME) {
      continue;
    }
    clicks.push(properties);
  }
  return clicks;
}

async function requestText(request: Request): Promise<string> {
  const body = request.postDataBuffer();
  if (body == null) {
    return '';
  }
  const [firstByte, secondByte] = body;
  if (firstByte === GZIP_FIRST_BYTE_VALUE && secondByte === GZIP_SECOND_BYTE_VALUE) {
    const stream = new Blob([new Uint8Array(body)])
      .stream()
      .pipeThrough(new DecompressionStream('gzip'));
    const decompressed = await new Response(stream).text();
    return decompressed;
  }
  const text = body.toString();
  const unwrapped = text.startsWith(BEACON_DATA_PREFIX)
    ? decodeURIComponent(text.slice(BEACON_DATA_PREFIX.length))
    : text;
  return jsonStartPattern.test(unwrapped) ? unwrapped : Buffer.from(unwrapped, 'base64').toString();
}

export function heroBuyLink(page: Page): Locator {
  return page.locator('[data-part="hero"] [data-part="buy-button"]');
}

function isPostHogRequest(request: Request): boolean {
  return postHogHosts.has(new URL(request.url()).hostname);
}

async function routeOutside(context: BrowserContext, visit: StoreVisit): Promise<void> {
  await context.route(
    (url) => !siteHosts.has(url.hostname),
    async (route) => {
      const request = route.request();
      const { hostname } = new URL(request.url());
      if (postHogHosts.has(hostname)) {
        visit.postHogRequests.push(request);
        await route.fulfill({ body: '{}', contentType: 'application/json' });
        return;
      }
      if (hostname === checkoutHost) {
        await route.fulfill({ body: '<title>Checkout</title>', contentType: 'text/html' });
        return;
      }
      await route.abort();
    },
  );
}

async function sentEvents(request: Request): Promise<ReadonlyArray<SentEvent>> {
  try {
    const payload: unknown = JSON.parse(await requestText(request));
    const events = isBatch(payload) ? payload.batch : [payload];
    return events.filter((event) => isSentEvent(event));
  } catch {
    return [];
  }
}

function isBatch(value: unknown): value is SentBatch {
  return (
    typeof value === 'object' && value != null && 'batch' in value && Array.isArray(value.batch)
  );
}

function isSentEvent(value: unknown): value is SentEvent {
  return typeof value === 'object' && value != null && 'event' in value && 'properties' in value;
}

type SentBatch = { batch: ReadonlyArray<unknown> };

type SentEvent = { event: string; properties: Readonly<Record<string, unknown>> };

export type StoreVisit = { postHogRequests: Request[] };
