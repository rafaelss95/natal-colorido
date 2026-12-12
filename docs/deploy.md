# Deploy

Cloudflare Workers Builds publishes the site with `wrangler.jsonc`, which serves the `dist` folder as static assets. A request that matches no file reaches `source/worker.ts`, which redirects it to the home page and keeps the query string, so an old or mistyped link with campaign parameters still lands on the store. The build command is `npm run build`. A push to `main` runs `npx wrangler deploy`. A push to any other branch runs `npx wrangler preview`, which creates a Preview and comments its URL on the pull request. Workers Builds uses the Wrangler version pinned in `package.json`, and `wrangler preview` needs 4.135.0 or later. No script in the repository calls Wrangler, so knip ignores it. Node comes from `.node-version`. After a build, `npx wrangler deploy --dry-run` checks the configuration without publishing.

Links shared on WhatsApp, Instagram, and other apps show `public/share-image.jpg`, a 1200 by 630 capture of the hero without the header, price, and buttons. The share tags need absolute URLs, so `astro.config.ts` picks the address at build time with `source/site-url.ts`: the production domain `natalcolorido.com.br` on `main` and locally, and the branch Preview address on other branches, read from `WORKERS_CI_BRANCH`. `source/site-address.ts` holds the domain and the `workers.dev` host.

Every page names its production address in a canonical link, so search engines treat the `workers.dev` host and the Previews as copies. `src/pages/sitemap.xml.ts` lists the pages at the production address, and `src/pages/robots.txt.ts` points to it. The robots rules let search engines in only when the build serves the production address, so Previews stay out of search results.

Before the first deploy to `main`, the domain has to serve the Worker. In the Cloudflare dashboard, add `natalcolorido.com.br` as a zone, open the Worker, and add the domain under Domains and Routes. Then redirect `www.natalcolorido.com.br` to the apex with a redirect rule.

The Cloudflare Web Analytics beacon is added only when Workers Builds builds `main`. [Conversion](conversion.md) explains what it measures.
