import postcssGlobalData from '@csstools/postcss-global-data';
import { defineConfig } from 'astro/config';
import postcssCustomMedia from 'postcss-custom-media';
import postcssNesting from 'postcss-nesting';
import { contentSecurityDirectives, scriptSources } from '#source/content-security.ts';
import { siteAddress } from '#source/site-address.ts';
import { siteUrl } from '#source/site-url.ts';

export default defineConfig({
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  output: 'static',
  redirects: { '/natal': '/', '/natal/ebook': '/#oferta' },
  scopedStyleStrategy: 'where',
  security: {
    csp: {
      directives: [...contentSecurityDirectives],
      scriptDirective: { resources: [...scriptSources] },
    },
  },
  site: siteUrl(siteAddress),
  vite: {
    css: {
      postcss: {
        plugins: [
          postcssGlobalData({ files: ['src/styles/breakpoints.css'] }),
          postcssNesting(),
          postcssCustomMedia(),
        ],
      },
    },
  },
});
