import postcssGlobalData from "@csstools/postcss-global-data";
import { defineConfig } from "astro/config";
import postcssCustomMedia from "postcss-custom-media";
import postcssNesting from "postcss-nesting";
import { siteUrl } from "#source/site-url.ts";

export default defineConfig({
  devToolbar: { enabled: false },
  output: "static",
  redirects: {
    "/natal": "/",
    "/natal/ebook": "/#oferta",
  },
  scopedStyleStrategy: "where",
  site: siteUrl(process.env["WORKERS_CI_BRANCH"] ?? null),
  vite: {
    css: {
      postcss: {
        plugins: [
          postcssGlobalData({ files: ["src/styles/breakpoints.css"] }),
          postcssNesting(),
          postcssCustomMedia(),
        ],
      },
    },
  },
});
