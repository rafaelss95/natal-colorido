import postcssGlobalData from "@csstools/postcss-global-data";
import { defineConfig } from "astro/config";
import postcssCustomMedia from "postcss-custom-media";
import postcssNesting from "postcss-nesting";
import { siteUrl } from "#source/site-url.ts";

const siteAddress = {
  branch: process.env["WORKERS_CI_BRANCH"] ?? null,
  productionBranch: "main",
  workerHost: "natal-colorido.espacocriativo.workers.dev",
};

export default defineConfig({
  build: { inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  output: "static",
  redirects: {
    "/natal": "/",
    "/natal/ebook": "/#oferta",
  },
  scopedStyleStrategy: "where",
  site: siteUrl(siteAddress),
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
