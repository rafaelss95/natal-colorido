import type { APIRoute } from 'astro';
import { robotsText } from '#source/search-files';
import { PRODUCTION_URL, siteAddress } from '#source/site-address';
import { siteUrl } from '#source/site-url';

export const GET: APIRoute = () =>
  new Response(robotsText(PRODUCTION_URL, siteUrl(siteAddress) === PRODUCTION_URL), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
