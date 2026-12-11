# Deploy

Cloudflare Workers Builds publishes the site with `wrangler.jsonc`, which serves the `dist` folder as static assets. The build command is `npm run build`. A push to `main` runs `npx wrangler deploy`. A push to any other branch runs `npx wrangler preview`, which creates a Preview and comments its URL on the pull request. Workers Builds uses the Wrangler version pinned in `package.json`, and `wrangler preview` needs 4.135.0 or later. No script in the repository calls Wrangler, so knip ignores it. Node comes from `.node-version`. After a build, `npx wrangler deploy --dry-run` checks the configuration without publishing.

Links shared on WhatsApp, Instagram, and other apps show `public/share-image.jpg`, a 1200 by 630 capture of the hero without the header, price, and buttons. The share tags need absolute URLs, so `astro.config.ts` picks the address at build time with `source/site-url.ts`: the production `workers.dev` address on `main` and locally, and the branch Preview address on other branches, read from `WORKERS_CI_BRANCH`. A custom domain only needs a change in `source/site-address.ts`.

The Cloudflare Web Analytics beacon is added only when Workers Builds builds `main`. [Conversion](conversion.md) explains what it measures.
