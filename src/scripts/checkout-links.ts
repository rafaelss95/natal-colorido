import { checkoutLink } from '#source/checkout-link';
import {
  CookieChoice,
  cookieAcceptedEventName,
  cookieChoiceStorageKey,
} from '#source/cookie-consent';

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
  if (link.origin === globalThis.location.origin) {
    continue;
  }
  link.href = checkoutLink(link.href, globalThis.location.search);
}

async function registerClick(): Promise<void> {
  const oppref = new URLSearchParams(globalThis.location.search).get('oppref');
  if (!oppref || globalThis.location.hostname !== 'natalcolorido.com.br') {
    return;
  }
  const response = await fetch('/ads/click', {
    body: JSON.stringify({ consent: true, oppref }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
    redirect: 'error',
  });
  if (!response.ok) {
    return;
  }
  const { sck } = await response.json();
  if (typeof sck !== 'string' || !/^[0-9a-f]{32}$/u.test(sck)) {
    return;
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
    const target = new URL(link.href);
    if (target.origin !== 'https://pay.kiwify.com.br') {
      continue;
    }
    target.searchParams.set('sck', sck);
    link.href = target.href;
  }
}

function trackClick(): void {
  void registerClick().catch(() => null);
}

try {
  if (localStorage.getItem(cookieChoiceStorageKey) === CookieChoice.ACCEPTED) {
    trackClick();
  } else {
    document.addEventListener(cookieAcceptedEventName, trackClick, { once: true });
  }
} catch {
  document.addEventListener(cookieAcceptedEventName, trackClick, { once: true });
}
