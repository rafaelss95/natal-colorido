import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import { CHECKOUT_URL } from '#source/checkout-link';
import { pricePhaseOn } from '#source/offer-calendar';
import { formattedPrice } from '#source/price-texts';
import { priceInCentsDuring } from '#source/prices';

const CODE_PATTERN = /\/(?<code>\w+)$/u;
const SUCCESS_STATUS_NUMBER = 200;

function checkoutPriceInCents(html: string): number | null {
  const code = CODE_PATTERN.exec(CHECKOUT_URL)?.groups?.code ?? '';
  const [, cents] = new RegExp(`"${code}","[^"]*",(\\d+),`, 'u').exec(html) ?? [];
  return numberOrNull(cents);
}

export function checkoutProblems(answer: CheckoutAnswer, now: Date): ReadonlyArray<string> {
  if (answer.status !== SUCCESS_STATUS_NUMBER) {
    return [`The checkout page answers ${String(answer.status)}`];
  }
  const checkoutPrice = checkoutPriceInCents(answer.text);
  if (checkoutPrice == null) {
    return ['The price of the checkout page could not be read'];
  }
  const sitePrice = priceInCentsDuring(pricePhaseOn(now));
  return checkoutPrice === sitePrice
    ? []
    : [
        `The site shows ${formattedPrice(sitePrice)} and the checkout charges ${formattedPrice(checkoutPrice)}. Change the price on the checkout platform`,
      ];
}

export type CheckoutAnswer = { status: number; text: string };
