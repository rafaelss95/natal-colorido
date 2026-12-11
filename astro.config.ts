import postcssGlobalData from "@csstools/postcss-global-data";
import { defineConfig } from "astro/config";
import postcssCustomMedia from "postcss-custom-media";

export default defineConfig({
  devToolbar: { enabled: false },
  output: "static",
  redirects: {
    "/natal": "/",
    "/natal/ebook": "/#oferta",
  },
  scopedStyleStrategy: "where",
  vite: {
    css: {
      postcss: {
        plugins: [
          postcssGlobalData({ files: ["src/styles/breakpoints.css"] }),
          postcssCustomMedia(),
        ],
      },
    },
  },
});
