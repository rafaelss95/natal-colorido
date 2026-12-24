import { OTHER_CHECKOUT_LOCATION } from '#source/checkout-location';
import {
  CookieChoice,
  COOKIE_CHOICE_STORAGE_KEY,
  COOKIE_REFUSED_EVENT_NAME,
} from '#source/cookie-consent';
import { copy } from '#source/copy';
import { PricePhase } from '#source/offer-calendar';
import { CENTS_PER_REAL_COUNT, prices } from '#source/prices';

const PIXEL_ID_PATTERN = /^\d+$/u;
const META_PIXEL_ENABLED_VALUE = 'on';
const productDetails = {
  content_ids: ['natal-colorido'],
  content_name: copy.text.ebookTitle,
  content_type: 'product',
  currency: 'BRL',
} as const;
const SECTION_SEEN_MARGIN = '0px 0px -50% 0px';
export const META_PIXEL_EVENT_HOST = 'https://www.facebook.com';
export const META_PIXEL_SCRIPT_HOST = 'https://connect.facebook.net';
export const metaPixelServerHosts = [
  'https://1c-e0e78bd7d7fd408d87142c500d5b8890.ecs.us-west-1.on.aws',
  'https://vwdb33u4tj1q.cloud.run',
] as const;

export function isMetaPixelEnabled({ META_PIXEL_ENABLED }: MetaPixelEnvironment): boolean {
  return META_PIXEL_ENABLED === META_PIXEL_ENABLED_VALUE;
}

export function metaPixelIdentifier(environment: MetaPixelEnvironment): string | null {
  const { META_PIXEL_ID = '' } = environment;
  return isMetaPixelEnabled(environment) && PIXEL_ID_PATTERN.test(META_PIXEL_ID)
    ? META_PIXEL_ID
    : null;
}

export function metaPixelScript(pixelIdentifier: string): string {
  const identifier = JSON.stringify(pixelIdentifier);
  const libraryAddress = JSON.stringify(`${META_PIXEL_SCRIPT_HOST}/en_US/fbevents.js`);
  const refusedChoice = JSON.stringify(CookieChoice.REFUSED);
  const refusedEvent = JSON.stringify(COOKIE_REFUSED_EVENT_NAME);
  const storageKey = JSON.stringify(COOKIE_CHOICE_STORAGE_KEY);
  const snippet = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',${libraryAddress});fbq('init',${identifier});fbq('track','PageView');`;
  return `(() => {
${shopSignalScript()}
${shopLifecycleScript()}
  let isHalted = false;
  const start = () => {
    ${snippet}
    whenDocumentReady(trackShop);
  };
  const halt = () => {
    if (isHalted) return;
    isHalted = true;
    haltShop();
    if (typeof fbq !== 'function') return;
    if (Array.isArray(fbq.queue)) fbq.queue.length = 0;
    fbq('consent', 'revoke');
  };
  const readChoice = () => {
    try {
      return localStorage.getItem(${storageKey});
    } catch {
      return null;
    }
  };
  if (readChoice() === ${refusedChoice}) return;
  start();
  document.addEventListener(${refusedEvent}, halt, { once: true });
})();`;
}

function shopLifecycleScript(): string {
  return `  const trackShop = () => {
    if (isHalted || shopElement() == null) return;
    fbq('track', 'ViewContent', { ...product, value: value() });
    sendWhenSeen('[data-part="previews"]', 'ViewSamples');
    sendWhenSeen('[data-part="offer"]', 'ViewOffer');
    clickListener = onShopClick;
    document.addEventListener('click', onShopClick, { capture: true });
  };
  const haltShop = () => {
    for (const observer of observers) observer.disconnect();
    observers.length = 0;
    if (clickListener == null) return;
    document.removeEventListener('click', clickListener, { capture: true });
    clickListener = null;
  };
  const whenDocumentReady = (callback) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
      return;
    }
    callback();
  };`;
}

function shopSignalScript(): string {
  const offerValue = String(prices.offerInCents / CENTS_PER_REAL_COUNT);
  const other = JSON.stringify(OTHER_CHECKOUT_LOCATION);
  const product = JSON.stringify(productDetails);
  const regularPhase = JSON.stringify(PricePhase.REGULAR);
  const regularValue = String(prices.regularInCents / CENTS_PER_REAL_COUNT);
  const seenMargin = JSON.stringify(SECTION_SEEN_MARGIN);
  return `  const product = ${product};
  const observers = [];
  let clickListener = null;
  const shopElement = () => document.querySelector('[data-price-phase]');
  const value = () => (shopElement()?.dataset.pricePhase === ${regularPhase} ? ${regularValue} : ${offerValue});
  const locationOf = (element) => element.closest('[data-checkout-location]')?.dataset.checkoutLocation ?? ${other};
  const send = (name, details) => {
    if (isHalted) return;
    fbq('trackCustom', name, { ...product, ...details, value: value() });
  };
  const sendWhenSeen = (selector, name) => {
    const section = document.querySelector(selector);
    if (section == null) return;
    const observer = new IntersectionObserver((entries) => {
      if (isHalted || !entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      send(name, {});
    }, { rootMargin: ${seenMargin} });
    observers.push(observer);
    observer.observe(section);
  };
  const onShopClick = (event) => {
    if (isHalted || !(event.target instanceof Element)) return;
    const buyButton = event.target.closest('[data-part="buy-button"]');
    if (buyButton != null) {
      send('BuyButtonClick', { location: locationOf(buyButton) });
      return;
    }
    const zoom = event.target.closest('[data-part="page-zoom"]');
    if (zoom != null) send('OpenSample', { location: locationOf(zoom) });
  };`;
}

type MetaPixelEnvironment = { META_PIXEL_ENABLED?: string; META_PIXEL_ID?: string };
