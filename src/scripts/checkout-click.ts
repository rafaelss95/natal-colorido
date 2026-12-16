import { captureCheckoutClick } from '#scripts/session-replay';
import { checkoutClickProperties } from '#source/checkout-click';
import { CHECKOUT_URL } from '#source/checkout-link';
import { otherCheckoutLocation } from '#source/checkout-location';

const MIDDLE_BUTTON_NUMBER = 1;
const REPEATED_CLICK_WINDOW_IN_MILLISECONDS = 1000;
const checkoutOrigin = new URL(CHECKOUT_URL).origin;
let lastClick: CheckoutClick | null = null;

function checkoutLinkOf(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) {
    return null;
  }
  const link = target.closest<HTMLAnchorElement>('a[data-part="buy-button"]');
  return link?.origin === checkoutOrigin ? link : null;
}

function isRepeatedClick(link: HTMLAnchorElement, time: number): boolean {
  return lastClick?.link === link && time - lastClick.time < REPEATED_CLICK_WINDOW_IN_MILLISECONDS;
}

function recordCheckoutClick(event: MouseEvent): void {
  const link = checkoutLinkOf(event.target);
  if (link == null || isRepeatedClick(link, event.timeStamp)) {
    return;
  }
  lastClick = { link, time: event.timeStamp };
  const location =
    link.closest<HTMLElement>('[data-checkout-location]')?.dataset.checkoutLocation ??
    otherCheckoutLocation;
  captureCheckoutClick(checkoutClickProperties(link.href, location));
}

document.addEventListener('click', recordCheckoutClick, { capture: true });
document.addEventListener(
  'auxclick',
  (event) => {
    if (event.button !== MIDDLE_BUTTON_NUMBER) {
      return;
    }
    recordCheckoutClick(event);
  },
  { capture: true },
);

type CheckoutClick = { link: HTMLAnchorElement; time: number };
