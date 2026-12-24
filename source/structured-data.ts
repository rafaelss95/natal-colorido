import { copy } from '#source/copy';
import { ebook } from '#source/ebook';
import { offerLastDayText, PricePhase, pricePhaseOn } from '#source/offer-calendar';
import { CENTS_PER_REAL_COUNT, priceInCentsDuring } from '#source/prices';

const PRICE_DECIMAL_PLACES_COUNT = 2;

export function productStructuredData({ imageUrl, now, pageUrl }: ProductPage): string {
  const phase = pricePhaseOn(now);
  const isOffer = phase !== PricePhase.REGULAR;
  const priceInCents = priceInCentsDuring(phase);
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
        merchantReturnDays: ebook.guaranteeInDays,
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
    String.raw`\u003c`,
  );
}

type ProductPage = { imageUrl: string; now: Date; pageUrl: string };
