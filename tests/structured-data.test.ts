import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { jsonValue, valueAt } from '#source/json-values';
import { productStructuredData } from '#source/structured-data';

const page = {
  imageUrl: 'https://natalcolorido.com.br/share-image.jpg',
  pageUrl: 'https://natalcolorido.com.br/',
};

function product(now: Date): unknown {
  return jsonValue(productStructuredData({ ...page, now }));
}

test('during the Christmas offer the product carries the offer price until the 24th', () => {
  expect(product(new Date('2026-12-12T12:00:00Z'))).toMatchObject({
    name: copy.text.ebookTitle,
    offers: {
      hasMerchantReturnPolicy: { merchantReturnDays: 7 },
      price: '14.97',
      priceCurrency: 'BRL',
      priceValidUntil: '2026-12-24',
      url: page.pageUrl,
    },
  });
});

test('outside the offer the product carries the regular price with no end date', () => {
  const offers = valueAt(product(new Date('2027-02-10T12:00:00Z')), ['offers']);
  expect(offers).toMatchObject({ price: '29.90' });
  expect(offers).not.toHaveProperty('priceValidUntil');
});

test('the data can sit inside a script tag', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  const data = productStructuredData({ ...page, imageUrl: '</script>', now });
  expect(data).not.toContain('<');
  expect(jsonValue(data)).toMatchObject({ image: '</script>' });
});
