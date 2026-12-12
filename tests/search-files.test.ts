import { expect, test } from 'vitest';
import { llmsText, robotsText, sitemapXml } from '#source/search-files.ts';

test('the sitemap lists every page at the production address', () => {
  expect(sitemapXml('https://giftshop.example', ['/', '/about'])).toBe(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://giftshop.example/</loc></url>\n  <url><loc>https://giftshop.example/about</loc></url>\n</urlset>\n',
  );
});

test('robots let search engines in only on the production address', () => {
  expect(robotsText('https://giftshop.example', true)).toBe(
    'User-agent: *\nAllow: /\n\nSitemap: https://giftshop.example/sitemap.xml\n',
  );
  expect(robotsText('https://giftshop.example', false)).toBe(
    'User-agent: *\nDisallow: /\n\nSitemap: https://giftshop.example/sitemap.xml\n',
  );
});

test('the guide for AI tools follows the llms.txt layout', () => {
  expect(
    llmsText('https://giftshop.example', {
      details: 'Printable gifts.',
      pages: [{ description: 'Every gift.', path: '/', title: 'Shop' }],
      pagesTitle: 'Pages',
      summary: 'A gift shop.',
      title: 'Gift Shop',
    }),
  ).toBe(
    '# Gift Shop\n\n> A gift shop.\n\nPrintable gifts.\n\n## Pages\n\n- [Shop](https://giftshop.example/): Every gift.\n',
  );
});
