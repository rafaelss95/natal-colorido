import { captureCheckoutClick } from '#scripts/session-replay';
import { checkoutClickProperties } from '#source/checkout-click';
import { CHECKOUT_URL } from '#source/checkout-link';
import { otherCheckoutLocation } from '#source/checkout-location';

const MIDDLE_BUTTON_NUMBER = 1;
const checkoutOrigin = new URL(CHECKOUT_URL).origin;

function checkoutLinkOf(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) {
    return null;
  }
  const link = target.closest<HTMLAnchorElement>('a[data-part="buy-button"]');
  return link?.origin === checkoutOrigin ? link : null;
}

function recordCheckoutClick(event: MouseEvent): void {
  const link = checkoutLinkOf(event.target);
  if (link == null || event.detail > 1) {
    return;
  }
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
