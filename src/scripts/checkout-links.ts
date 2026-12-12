import { checkoutLink } from '#source/checkout-link.ts';

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
  if (link.origin === globalThis.location.origin) {
    continue;
  }
  link.href = checkoutLink(link.href, globalThis.location.search);
}
