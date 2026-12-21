import type { Page } from '@playwright/test';
import type { CookieChoice } from '#source/cookie-consent';
import { COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';

const OFFER_DAY = new Date('2026-12-15T12:00:00-03:00');
const PIXEL_LIBRARY_MOCK = `(() => {
  const queued = window.fbq.queue.splice(0);
  window.fbq.callMethod = (...details) => {
    window.recordPixelCall(...details);
  };
  for (const details of queued) window.fbq.callMethod(...details);
})();`;
const PIXEL_LIBRARY_PATTERN = /^https:\/\/connect\.facebook\.net\/en_US\/fbevents\.js$/u;
const siteHosts = new Set<string>(['127.0.0.1', 'localhost']);

export function callsNamed(pixel: PixelRecording, eventName: string): ReadonlyArray<PixelCall> {
  return pixel.calls.filter(({ name }) => name === eventName);
}

export function eventDetails(pixel: PixelRecording, eventName: string): unknown {
  return callsNamed(pixel, eventName).at(-1)?.details ?? null;
}

export async function recordPixel(
  page: Page,
  { choice = null, day = OFFER_DAY }: PixelRecordingOptions = {},
): Promise<PixelRecording> {
  const pixel: PixelRecording = { blockedHosts: [], calls: [], libraryLoadCount: 0 };
  await page.exposeFunction(
    'recordPixelCall',
    (command: string, name: string, details: unknown) => {
      pixel.calls.push({ command, details, name });
    },
  );
  await page.context().route(
    (url) => !siteHosts.has(url.hostname),
    async (route) => {
      const address = route.request().url();
      if (PIXEL_LIBRARY_PATTERN.test(address)) {
        pixel.libraryLoadCount += 1;
        await route.fulfill({ body: PIXEL_LIBRARY_MOCK, contentType: 'text/javascript' });
        return;
      }
      pixel.blockedHosts.push(new URL(address).hostname);
      await route.abort();
    },
  );
  await page.addInitScript(
    ([key, value]) => {
      if (value != null) {
        localStorage.setItem(key, value);
      }
      document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('[data-part="buy-button"]')) {
          event.preventDefault();
        }
      });
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
  await page.clock.install({ time: day });
  return pixel;
}

export function savedChoice(choice: CookieChoice): PixelRecordingOptions {
  return { choice };
}

export type PixelCall = { command: string; details: unknown; name: string };

export type PixelRecording = {
  blockedHosts: string[];
  calls: PixelCall[];
  libraryLoadCount: number;
};

export type PixelRecordingOptions = { choice?: CookieChoice | null; day?: Date };
