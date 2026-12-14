import postcssGlobalData from '@csstools/postcss-global-data';
import { defineConfig } from 'astro/config';
import postcssCustomMedia from 'postcss-custom-media';
import postcssNesting from 'postcss-nesting';
import { contentSecurityDirectivesFor, scriptSourcesFor } from '#source/content-security';
import { isMetaPixelEnabled, metaPixelEnvironmentFrom } from '#source/meta-pixel';
import { siteAddress } from '#source/site-address';
import { siteUrl } from '#source/site-url';

const isMetaPixelOn = isMetaPixelEnabled(metaPixelEnvironmentFrom(process.env).flag);

export default defineConfig({
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  output: 'static',
  redirects: { '/natal': '/', '/natal/ebook': '/#oferta' },
  scopedStyleStrategy: 'where',
  security: {
    csp: {
      directives: [...contentSecurityDirectivesFor(isMetaPixelOn)],
      scriptDirective: { resources: [...scriptSourcesFor(isMetaPixelOn)] },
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
