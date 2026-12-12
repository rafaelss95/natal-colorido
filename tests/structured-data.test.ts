import { expect, test } from 'vitest';
import { copy } from '#source/copy.ts';
import { productStructuredData } from '#source/structured-data.ts';

const RETURN_WINDOW_DAYS_COUNT = 7;
const page = {
  imageUrl: 'https://natalcolorido.com.br/share-image.jpg',
  pageUrl: 'https://natalcolorido.com.br/',
};

function product(now: Date): ProductData {
  return JSON.parse(productStructuredData({ ...page, now })) as ProductData;
}

test('during the Christmas offer the product carries the offer price until the 24th', () => {
  const { name, offers } = product(new Date('2026-12-12T12:00:00Z'));
  expect(name).toBe(copy.text.ebookTitle);
  expect(offers).toMatchObject({
    price: '14.97',
    priceCurrency: 'BRL',
    priceValidUntil: '2026-12-24',
    url: page.pageUrl,
  });
  expect(offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(RETURN_WINDOW_DAYS_COUNT);
});

test('outside the offer the product carries the regular price with no end date', () => {
  const { offers } = product(new Date('2027-02-10T12:00:00Z'));
  expect(offers.price).toBe('29.90');
  expect(offers).not.toHaveProperty('priceValidUntil');
});

test('the data can sit inside a script tag', () => {
  expect(productStructuredData({ ...page, now: new Date('2026-12-12T12:00:00Z') })).not.toContain(
    '<',
  );
});

type ProductData = { name: string; offers: ProductOffer };

type ProductOffer = {
  hasMerchantReturnPolicy: ReturnPolicy;
  price: string;
  priceCurrency: string;
  priceValidUntil?: string;
  url: string;
};

type ReturnPolicy = { merchantReturnDays: number };
