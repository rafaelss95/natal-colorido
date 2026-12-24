import postcssGlobalData from '@csstools/postcss-global-data';
import { defineConfig, sharpImageService } from 'astro/config';
import postcssCustomMedia from 'postcss-custom-media';
import postcssNesting from 'postcss-nesting';
import { contentSecurityDirectivesFor, scriptSourcesFor } from '#source/content-security';
import { isMetaPixelEnabled } from '#source/meta-pixel';
import { siteAddress } from '#source/site-address';
import { siteUrl } from '#source/site-url';

const IS_META_PIXEL_ON = isMetaPixelEnabled(process.env);

export default defineConfig({
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  image: { service: sharpImageService({ avif: { tune: 'ssim' } }) },
  redirects: { '/natal': '/', '/natal/ebook': '/' },
  scopedStyleStrategy: 'where',
  security: {
    csp: {
      directives: [...contentSecurityDirectivesFor(IS_META_PIXEL_ON)],
      scriptDirective: { resources: [...scriptSourcesFor(IS_META_PIXEL_ON)] },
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
