import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  redirects: {
    "/natal": "/",
    "/natal/ebook": "/#oferta",
  },
  devToolbar: { enabled: false },
});
