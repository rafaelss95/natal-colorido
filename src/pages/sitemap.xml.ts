import type { APIRoute } from 'astro';
import { sitemapXml, sitePaths } from '#source/search-files.ts';
import { siteAddress } from '#source/site-address.ts';
import { productionUrl } from '#source/site-url.ts';

export const GET: APIRoute = () =>
  new Response(sitemapXml(productionUrl(siteAddress), sitePaths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
