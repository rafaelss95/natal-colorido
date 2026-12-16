import type { CheckoutClickProperties } from '#source/checkout-click';
import { checkoutClickProperties } from '#source/checkout-click';
import { OTHER_CHECKOUT_LOCATION } from '#source/checkout-location';

const MIDDLE_BUTTON_NUMBER = 1;

export function listenToCheckoutClicks(capture: CheckoutClickCapture): void {
  const record = (event: MouseEvent): void => {
    const link = checkoutLinkOf(event.target);
    if (link == null || event.detail > 1) {
      return;
    }
    const location =
      link.closest<HTMLElement>('[data-checkout-location]')?.dataset.checkoutLocation ??
      OTHER_CHECKOUT_LOCATION;
    capture(checkoutClickProperties(link.href, location));
  };
  document.addEventListener('click', record, { capture: true });
  document.addEventListener(
    'auxclick',
    (event) => {
      if (event.button !== MIDDLE_BUTTON_NUMBER) {
        return;
      }
      record(event);
    },
    { capture: true },
  );
}

function checkoutLinkOf(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) {
    return null;
  }
  const link = target.closest<HTMLAnchorElement>('a[data-part="buy-button"]');
  const store = document.querySelector<HTMLElement>('[data-part="scroll-root"]');
  return link != null && link.origin === store?.dataset.checkoutOrigin ? link : null;
}

type CheckoutClickCapture = (properties: CheckoutClickProperties) => void;
