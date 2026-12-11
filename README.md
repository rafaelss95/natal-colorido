# Natal Colorido

A Christmas site built with Astro and deployed on Cloudflare Workers.

This repository starts with the guardrails and conventions that every change follows. Read [docs/coding-standards.md](docs/coding-standards.md) before changing anything.

## Setup

`npm ci` installs the pinned tools. `pre-commit install --hook-type pre-commit --hook-type commit-msg` runs the checks before each commit.

## Checks

`npm run check` runs every command below.

- `npm run lint` runs oxlint with the correctness, suspicious, perf, pedantic, and style categories
- `npm run format:check` runs oxfmt, the Astro formatter, and the blank line check for function bodies
- `npm run typecheck` runs the TypeScript compiler
- `npm run check:sorted` checks JSON keys, enum members, type fields, type aliases, constant lists, `.gitignore`, and the marked lists in Markdown files
- `npm run check:line-endings` checks that tracked text files use LF and end with a newline
- `npm run check:source` checks TypeScript, markup, CSS, names, language, visitor copy, dependency pins, and the oxlint configuration
- `npm run check:dead-code` runs knip and fails on a file in `public` or `src/assets` that the site does not use
- `npm test` runs Vitest and fails under 90% coverage of `source`
- `npm run check:commits` checks commit subjects since `origin/main`

## Browser tests

`npm run build` and then `npm run test:browser` open the built site in Chromium at 1440 by 900 and at 390 by 844. The tests click through the theme, the questions, the book, the color mode, the offer, and the exit offer, check the console, and compare every section with the screenshots in `tests/browser/screenshots`. They also run axe on both themes, keep the first load within a request and byte budget on one origin, and check that the price and the buy button show before scrolling and lead to the checkout. The first run needs `npx playwright install chromium`. After the build, `npm run check:lighthouse` runs Lighthouse on the phone and desktop presets and fails under 100 for accessibility, best practices, and SEO or under 90 for performance. The performance score moves a few points between runs, so the byte budget is the steady guard. CI runs the same steps.

When a visual change is intended, run `npm run test:browser:update` on Ubuntu 24.04, or run the Update screenshots workflow on the branch in GitHub Actions. The workflow commits the new screenshots. A commit made by the workflow does not start CI, so push again or rerun CI afterwards.

## Deploy

Cloudflare Workers Builds publishes the site with `wrangler.jsonc`, which serves the `dist` folder as static assets. The build command is `npm run build`. A push to `main` runs `npx wrangler deploy`. A push to any other branch runs `npx wrangler preview`, which creates a Preview and comments its URL on the pull request. Workers Builds uses the Wrangler version pinned in `package.json`, and `wrangler preview` needs 4.135.0 or later. No script in the repository calls Wrangler, so knip ignores it. Node comes from `.node-version`. After a build, `npx wrangler deploy --dry-run` checks the configuration without publishing.

Links shared on WhatsApp, Instagram, and other apps show `public/share-image.jpg`, a 1200 by 630 capture of the hero without the header, price, and buttons. The share tags need absolute URLs, so `astro.config.ts` picks the address at build time with `source/site-url.ts`: the production `workers.dev` address on `main` and locally, and the branch Preview address on other branches, read from `WORKERS_CI_BRANCH`. A custom domain only needs a change in `source/site-address.ts`.

## Conversion

Cloudflare Web Analytics counts the visits and Kiwify counts the sales. Every buy button sends `src=site` to the checkout, so Kiwify can tell the sales that came through the site. When a visit arrives with `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, or `utm_term`, the buy buttons pass those along too, so a shared link such as `/?utm_source=instagram` shows up by name in the Kiwify sales report. The conversion rate for a period is the Kiwify sales with `src=site` divided by the Web Analytics visits for the same dates.

Web Analytics needs the site token in `source/web-analytics.ts`. In the Cloudflare dashboard, open Web Analytics, add the production `workers.dev` host, and copy the value of `token` from the snippet. The token is public, since every visitor's browser reads it. The beacon is added only when Workers Builds builds `main`, so local runs, tests, and Previews never count as visits.

## Commit subjects

<!-- sort:commit-types -->

- build
- ci
- docs
- feat
- fix
- perf
- refactor
- revert
- style
- test

<!-- /sort:commit-types -->
