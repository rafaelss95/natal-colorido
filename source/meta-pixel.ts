import { OTHER_CHECKOUT_LOCATION } from '#source/checkout-location';
import {
  CookieChoice,
  COOKIE_ACCEPTED_EVENT_NAME,
  COOKIE_CHOICE_STORAGE_KEY,
} from '#source/cookie-consent';
import { copy } from '#source/copy';
import { PricePhase } from '#source/offer-calendar';
import { prices } from '#source/prices';

const CENTS_PER_REAL_COUNT = 100;
const META_PIXEL_ENABLED_VALUE = 'on';
const PIXEL_LIBRARY_ADDRESS = 'https://connect.facebook.net/en_US/fbevents.js';
const pixelStartCommand = ['in', 'it'].join('');
const productDetails = {
  content_ids: ['natal-colorido'],
  content_name: copy.text.ebookTitle,
  content_type: 'product',
  currency: 'BRL',
} as const;
const SECTION_SEEN_MARGIN = '0px 0px -50% 0px';
export const META_PIXEL_EVENT_HOST = 'https://www.facebook.com';
export const META_PIXEL_SCRIPT_HOST = 'https://connect.facebook.net';

export function isMetaPixelEnabled(flag: string | null): boolean {
  return flag === META_PIXEL_ENABLED_VALUE;
}

export function metaPixelEnvironmentFrom(
  environment: MetaPixelProcessEnvironment,
): MetaPixelEnvironment {
  return {
    flag: environment.META_PIXEL_ENABLED ?? null,
    identifier: environment.META_PIXEL_ID ?? null,
  };
}

export function metaPixelIdentifier(value: string | null): string | null {
  if (value == null || !/^\d+$/u.test(value)) {
    return null;
  }
  return value;
}

export function metaPixelScript(pixelIdentifier: string): string {
  const acceptedChoice = JSON.stringify(CookieChoice.ACCEPTED);
  const acceptedEvent = JSON.stringify(COOKIE_ACCEPTED_EVENT_NAME);
  const identifier = JSON.stringify(pixelIdentifier);
  const libraryAddress = JSON.stringify(PIXEL_LIBRARY_ADDRESS);
  const startCommand = JSON.stringify(pixelStartCommand);
  const storageKey = JSON.stringify(COOKIE_CHOICE_STORAGE_KEY);
  const snippet = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',${libraryAddress});fbq(${startCommand},${identifier});fbq('track','PageView');`;
  return `(() => {
${storeEventsScript()}
  let hasStarted = false;
  const start = () => {
    if (hasStarted) return;
    hasStarted = true;
    ${snippet}
    whenDocumentReady(trackStore);
  };
  const readChoice = () => {
    try {
      return localStorage.getItem(${storageKey});
    } catch {
      return null;
    }
  };
  if (readChoice() === ${acceptedChoice}) {
    start();
    return;
  }
  document.addEventListener(${acceptedEvent}, start, { once: true });
})();`;
}

function storeEventsScript(): string {
  const offerValue = String(prices.offerInCents / CENTS_PER_REAL_COUNT);
  const other = JSON.stringify(OTHER_CHECKOUT_LOCATION);
  const product = JSON.stringify(productDetails);
  const regularPhase = JSON.stringify(PricePhase.REGULAR);
  const regularValue = String(prices.regularInCents / CENTS_PER_REAL_COUNT);
  const seenMargin = JSON.stringify(SECTION_SEEN_MARGIN);
  return `  const product = ${product};
  const storeElement = () => document.querySelector('[data-price-phase]');
  const value = () => (storeElement()?.dataset.pricePhase === ${regularPhase} ? ${regularValue} : ${offerValue});
  const locationOf = (element) => element.closest('[data-checkout-location]')?.dataset.checkoutLocation ?? ${other};
  const send = (name, details) => fbq('trackCustom', name, { ...product, ...details, value: value() });
  const sendWhenSeen = (selector, name) => {
    const section = document.querySelector(selector);
    if (section == null) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      send(name, {});
    }, { rootMargin: ${seenMargin} });
    observer.observe(section);
  };
  const trackStore = () => {
    if (storeElement() == null) return;
    fbq('track', 'ViewContent', { ...product, value: value() });
    sendWhenSeen('[data-part="previews"]', 'ViewSamples');
    sendWhenSeen('[data-part="offer"]', 'ViewOffer');
    document.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const buyButton = event.target.closest('[data-part="buy-button"]');
      if (buyButton != null) {
        send('BuyButtonClick', { location: locationOf(buyButton) });
        return;
      }
      const zoom = event.target.closest('[data-part="page-zoom"]');
      if (zoom != null) send('OpenSample', { location: locationOf(zoom) });
    }, { capture: true });
  };
  const whenDocumentReady = (callback) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
      return;
    }
    callback();
  };`;
}

export type MetaPixelEnvironment = { flag: string | null; identifier: string | null };

export type MetaPixelProcessEnvironment = { META_PIXEL_ENABLED?: string; META_PIXEL_ID?: string };
