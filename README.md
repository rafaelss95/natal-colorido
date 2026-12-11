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

`npm run build` and then `npm run test:browser` open the built site in Chromium at 1440 by 900 and at 390 by 844. The tests click through the theme, the questions, the book, the color mode, and the offer, check the console, and compare every section with the screenshots in `tests/browser/screenshots`. The first run needs `npx playwright install chromium`. CI runs the same steps.

When a visual change is intended, run `npm run test:browser:update` on Ubuntu 24.04, or run the Update screenshots workflow on the branch in GitHub Actions. The workflow commits the new screenshots. A commit made by the workflow does not start CI, so push again or rerun CI afterwards.

## Deploy

Cloudflare Workers Builds publishes the site with `wrangler.jsonc`, which serves the `dist` folder as static assets. The build command is `npm run build`. A push to `main` runs `npx wrangler deploy`. A push to any other branch runs `npx wrangler preview`, which creates a Preview and comments its URL on the pull request. Workers Builds uses the Wrangler version pinned in `package.json`, and `wrangler preview` needs 4.135.0 or later. No script in the repository calls Wrangler, so knip ignores it. Node comes from `.node-version`. After a build, `npx wrangler deploy --dry-run` checks the configuration without publishing.

Links shared on WhatsApp, Instagram, and other apps show `public/share-image.jpg`, a 1200 by 630 capture of the hero without the header, price, and buttons. The share tags need absolute URLs, so `astro.config.ts` picks the address at build time with `source/site-url.ts`: the production `workers.dev` address on `main` and locally, and the branch Preview address on other branches, read from `WORKERS_CI_BRANCH`. A custom domain only needs a change there.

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
