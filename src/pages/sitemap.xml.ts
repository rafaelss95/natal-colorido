import type { APIRoute } from 'astro';
import { sitemapXml, sitePaths } from '#source/search-files';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

export const GET: APIRoute = () =>
  new Response(sitemapXml(productionUrl(siteAddress), sitePaths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
