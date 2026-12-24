import type { APIRoute } from 'astro';
import { sitemapXml, sitePaths } from '#source/search-files';
import { PRODUCTION_URL } from '#source/site-address';

export const GET: APIRoute = () =>
  new Response(sitemapXml(PRODUCTION_URL, sitePaths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
