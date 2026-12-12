import type { APIRoute } from 'astro';
import { robotsText } from '#source/search-files';
import { siteAddress } from '#source/site-address';
import { productionUrl, siteUrl } from '#source/site-url';

export const GET: APIRoute = () =>
  new Response(
    robotsText(productionUrl(siteAddress), siteUrl(siteAddress) === productionUrl(siteAddress)),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
