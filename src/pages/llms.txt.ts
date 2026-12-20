import type { APIRoute } from 'astro';
import { copy } from '#source/copy';
import { llmsText } from '#source/search-files';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

export const GET: APIRoute = () =>
  new Response(
    llmsText(productionUrl(siteAddress), {
      details: copy.text.footerText,
      pages: [
        { description: copy.text.metaDescription, path: '/', title: copy.text.llmsHomeLink },
        {
          description: copy.text.privacyDescription,
          path: '/privacidade/',
          title: copy.text.privacyLink,
        },
      ],
      pagesTitle: copy.text.llmsPagesTitle,
      summary: copy.text.shareTitle,
      title: copy.text.ebookTitle,
    }),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
