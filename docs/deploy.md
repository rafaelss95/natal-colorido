# Deploy

Cloudflare Workers Builds publishes the site with `wrangler.jsonc`, which serves the `dist` folder as static assets. A request that matches no file reaches `source/worker.ts`, which redirects it to the home page and keeps the query string, so an old or mistyped link with campaign parameters still lands on the shop. A mistyped address under the game page goes to the drawing list instead, and `source/purchase.ts` answers `/ads/click` and `/ads/kiwify`.

A missing file under `/.well-known/` answers 404 instead, so a tool that looks for a file there, such as the ARD manifest that Lighthouse checks, learns that the site has none instead of reading the home page. The build command is `pnpm run build`. A push to `main` runs `pnpm exec wrangler deploy`.

A push to any other branch runs `pnpm exec wrangler preview`, which creates a Preview and comments its URL on the pull request. Workers Builds uses the Wrangler version pinned in `package.json`, and `wrangler preview` needs 4.135.0 or later. No script in the repository calls Wrangler, so knip ignores it. Node comes from `.node-version`.

After a build, `pnpm exec wrangler deploy --dry-run` checks the configuration without publishing.

## Addresses and previews of a link

Links shared on WhatsApp, Instagram, and other apps show `public/share-image.jpg`, a 1200 by 630 capture of the hero without the header, price, and buttons. `pnpm run make:share-image` takes it from `dist`, and CI asks for a new one when the hero changes. Apps keep the old preview of a link for a while, and the [Sharing Debugger](https://developers.facebook.com/tools/debug/) of Meta reads the page again.

The share tags need absolute URLs, so `astro.config.ts` picks the address at build time with `source/site-url.ts`. It is the production domain `natalcolorido.com.br` on `main` and locally, and the branch Preview address on other branches, read from `WORKERS_CI_BRANCH`. `source/site-address.ts` holds the domain and the `workers.dev` host.

Every page names its production address in a canonical link, so search engines treat the Previews as copies. `wrangler.jsonc` turns off the `workers.dev` address of the production Worker, so the site answers only on its domain. It keeps `preview_urls` on, so the Previews still get their `workers.dev` addresses, which Cloudflare serves with `X-Robots-Tag: noindex`.

`src/pages/sitemap.xml.ts` lists the pages at the production address, and `src/pages/robots.txt.ts` points to it. The robots rules let search engines in only when the build serves the production address, so Previews stay out of search results.

The home page also carries product data for search engines, built by `source/structured-data.ts`: the name, description, share image, price in reais, and the 7 day return window. During the Christmas offer the price is the offer price and it says the price holds until December 24, so a search engine drops it on its own if no deploy runs after that day.

## Security headers

Every page carries a content security policy that Astro writes into a `meta` tag. It lets the page load files only from the site itself, plus the Cloudflare Web Analytics and PostHog hosts listed in `source/content-security.ts`. Astro adds a hash for each bundled script and style.

An inline script that has to run before the page paints lives in `source/inline-scripts.ts`, and `ShopLayout.astro` registers its hash, so a script written straight into the markup is blocked. A new outside service has to be added to `source/content-security.ts` first.

`public/_headers` keeps the other security headers, including `X-Frame-Options`, since a `meta` tag cannot forbid framing, and `Cross-Origin-Opener-Policy: same-origin`, so a window the site opens cannot reach back into it.

It also lets browsers keep every file under `/_astro/` for a year without asking again, since Astro puts a hash of the content in those names, so a changed file gets a new name. Cloudflare sends `max-age=0, must-revalidate` by default, which makes a returning visitor check every script, style sheet, image, and font again.

## Ad pixel

The Meta pixel stays off unless the build environment sets `META_PIXEL_ENABLED` to `on`. The pixel id is read from `META_PIXEL_ID` at build time and is never stored in the repository. Set both variables in the Cloudflare build environment, outside the repository, before turning the switch on.

With the switch off, the content security policy does not allow the Meta hosts, the shop sends no events, and the privacy page hides the ad topic.

With the switch on, the policy allows these hosts.

- `https://connect.facebook.net` for the pixel script
- `https://www.facebook.com` for its image, its connection, its event form, and its hidden frame
- The two in `metaPixelServerHosts`, in `source/meta-pixel.ts`, for the copy of each event that the pixel sends through a server of Meta. The first is the main one, and the second takes over when it fails

The setup of the pixel chooses those two, so a new pixel brings its own. Open the shop with the console of the browser, and an address the policy blocks shows up there.

Shop pages then send their events on load unless the visitor has refused the cookie notice. [Conversion](conversion.md) lists the events and what a refusal stops.

The visit measurement uses no cookies and keeps running either way, and the checkout still reports the purchase. The privacy page names each tool by what it does, not by company.

## Domain

Before the first deploy to `main`, the domain has to serve the Worker. In the Cloudflare dashboard, do this.

1. Add `natalcolorido.com.br` as a zone
2. Open the Worker and add the domain under Domains and Routes
3. Add a proxied DNS record for `www`, since a redirect rule only runs on a name that resolves
4. Redirect `www.natalcolorido.com.br` to the apex with a redirect rule
5. Turn on Always Use HTTPS under SSL/TLS, Edge Certificates, so a visit over plain `http` moves to `https` instead of loading the page unencrypted

## Game page

The game page under `/jogo/` stays out of search results in several ways: it is missing from the sitemap, its layout carries a `noindex, nofollow` robots tag, and `public/_headers` sends `X-Robots-Tag: noindex, nofollow` for every file under `/jogo/`, including the numbered PDF. It loads only the Cloudflare Web Analytics beacon.

Builds outside production, such as the branch Previews and local builds, add a Jogo link to the shop footer and a link home to the game footer, so both pages are easy to reach while testing. The production build leaves those links out.

Typing `jogo` on any page opens the game in every build, production included, so the owner can reach it without the address.

For this shortcut every page carries the game address in base64, so the address never shows as plain text on the published site. Base64 only hides the address from a quick look, it does not protect it, which is enough here because every buyer gets the same address in the book.

The Cloudflare Web Analytics beacon is added only when Workers Builds builds `main`. [Conversion](conversion.md) explains what it measures.

## Secret files

The repository is public, so git-crypt encrypts the files that make the book: the art in `book/art` and `book/originals`, the game drawings in `src/assets/game`, the numbered bonus book in `book/delivered`, the screenshots of the game, and `source/game-key.ts`. That module holds the part of the game address that only the book prints. `.gitattributes` lists these files, and `toolkit encrypted`, part of `pnpm run check`, fails when one of them is committed without encryption.

The key lives in the secret `GIT_CRYPT_KEY`, in base64, both in GitHub and in the build variables of the Worker in Cloudflare. In CI, `toolkit unlock` installs git-crypt, unlocks the checkout, and masks the game address, which `toolkit.secret.json` lists, in the logs. Workers Builds has no git-crypt, so `pnpm run build` first runs `toolkit open`, which opens the files with the same key. Without the key, the build stops and says so.

On another machine, `git-crypt unlock` with the key file opens the files.

No job attaches a file it makes, since anyone can download what a run of a public repository attaches. The private repository `natal-colorido-store` receives the files to deliver. `toolkit deliver` sends it the files that `delivery` in `toolkit.config.json` lists.

## Watching the live site

The Live site workflow runs after every deploy and 7 minutes past every hour, so the run of 0:07 comes right after the day the offer ends. It opens the pages and files of `liveSite` in `toolkit.config.json`, and the secret ones in `toolkit.secret.json`, then runs `pnpm run check:checkout-price`, which compares the price on the checkout page with the one the site shows on that day. `toolkit live-site` does the same on any machine.

On GitHub every run first waits for the deploy of the last commit to end, so a run that starts in the middle of a deploy does not judge the old version.

A problem that lasts three attempts opens an issue assigned to the repository owner, and the issue closes itself once everything is right.

After a merge the workflow first opens the pages while the old version is still up, and again once the deploy ends. When they worked before and break after, and no other merge came since, it also opens a pull request that undoes that merge. That one merges by itself once its checks pass, and closes by itself when the pages work again before that. [The toolkit](https://github.com/rafaelss95/toolkit#live-site) says when the undo goes in.

It never undoes a merge because of the checkout, since the price there is changed by hand. When it cannot push the branch, such as for a change to a workflow, an issue asks for the undo.
