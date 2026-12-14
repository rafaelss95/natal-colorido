import {
  CookieChoice,
  cookieAcceptedEventName,
  cookieChoiceStorageKey,
} from '#source/cookie-consent';

const metaPixelEnabledValue = 'on';
const pixelLibraryAddress = 'https://connect.facebook.net/en_US/fbevents.js';
const pixelStartCommand = ['in', 'it'].join('');
export const metaPixelEventHost = 'https://www.facebook.com';
export const metaPixelScriptHost = 'https://connect.facebook.net';

export function isMetaPixelEnabled(flag: string | null): boolean {
  return flag === metaPixelEnabledValue;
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

export function metaPixelPageViewScript(pixelIdentifier: string): string {
  const acceptedChoice = JSON.stringify(CookieChoice.ACCEPTED);
  const acceptedEvent = JSON.stringify(cookieAcceptedEventName);
  const identifier = JSON.stringify(pixelIdentifier);
  const libraryAddress = JSON.stringify(pixelLibraryAddress);
  const startCommand = JSON.stringify(pixelStartCommand);
  const storageKey = JSON.stringify(cookieChoiceStorageKey);
  const snippet = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',${libraryAddress});fbq(${startCommand},${identifier});fbq('track','PageView');`;
  return `(() => {
  const start = () => { ${snippet} };
  const readChoice = () => {
    try {
      return localStorage.getItem(${storageKey});
    } catch {
      return null;
    }
  };
  if (readChoice() === ${acceptedChoice}) start();
  document.addEventListener(${acceptedEvent}, start, { once: true });
})();`;
}

export type MetaPixelEnvironment = { flag: string | null; identifier: string | null };

export type MetaPixelProcessEnvironment = { META_PIXEL_ENABLED?: string; META_PIXEL_ID?: string };
