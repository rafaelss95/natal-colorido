import { copy } from '#source/copy';
import { PricePhase, offerLastDayText, pricePhaseOn } from '#source/price-phase';
import { storeNumbers } from '#source/store-numbers';

const CENTS_PER_REAL_COUNT = 100;
const PRICE_DECIMAL_PLACES_COUNT = 2;
const RETURN_WINDOW_DAYS_COUNT = 7;

export function productStructuredData({ imageUrl, now, pageUrl }: ProductPage): string {
  const isOffer = pricePhaseOn(now) !== PricePhase.REGULAR;
  const priceInCents = isOffer
    ? storeNumbers.pricesInCents.offer
    : storeNumbers.pricesInCents.regular;
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    brand: { '@type': 'Brand', name: copy.text.ebookTitle },
    description: copy.text.metaDescription,
    image: imageUrl,
    name: copy.text.ebookTitle,
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'BR',
        merchantReturnDays: RETURN_WINDOW_DAYS_COUNT,
        returnFees: 'https://schema.org/FreeReturn',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      },
      price: (priceInCents / CENTS_PER_REAL_COUNT).toFixed(PRICE_DECIMAL_PLACES_COUNT),
      priceCurrency: 'BRL',
      priceValidUntil: isOffer ? offerLastDayText(now) : null,
      url: pageUrl,
    },
  };
  return JSON.stringify(product, (_key, value: unknown) => value ?? undefined).replaceAll(
    '<',
    String.raw`<`,
  );
}

type ProductPage = { imageUrl: string; now: Date; pageUrl: string };
