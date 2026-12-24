import type { APIRoute } from 'astro';
import { copy } from '#source/copy';
import { llmsText } from '#source/search-files';
import { PRODUCTION_URL } from '#source/site-address';

export const GET: APIRoute = () =>
  new Response(
    llmsText(PRODUCTION_URL, {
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
