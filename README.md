# Natal Colorido

A one-page store for a printable Christmas coloring book for children. It is built with Astro, served by Cloudflare Workers, and sells through Kiwify. The checkout link lives in `source/checkout-link.ts`, so changing platforms means changing that link and this sentence.

## Start

Node comes from `.node-version`. `npm ci` installs the pinned tools, and `pre-commit install --hook-type pre-commit --hook-type commit-msg` runs the checks before each commit.

The files that make the book are encrypted with git-crypt. After a clone, `git-crypt unlock` with the key file opens them. Until then, `npm run build` stops and says so, and the checks fail on those files. [Deploy](docs/deploy.md#secret-files) says which files these are and where the key lives.

- `npm run dev` serves the site while you work
- `npm run check` runs every static check and the unit tests
- `npm run build` and then `npm run test:browser` test the built site
- `npm run check:lighthouse` scores the built site
- `npm run book` redraws the scenes and builds the two PDFs, the game files, and the site images, as [Artwork](docs/artwork.md) explains

## Docs

<!-- sort:docs -->

- [Architecture](docs/architecture.md) says what each folder, layout, shared component, script, and global style sheet does
- [Artwork](docs/artwork.md) explains where the book sources live, how the book routine runs, and which copies the site uses
- [Coding standards](docs/coding-standards.md) hold the rules every change follows, so read them before changing anything
- [Conversion](docs/conversion.md) explains how visits and sales are linked
- [Deploy](docs/deploy.md) covers Workers Builds, Previews, the share preview, and the encrypted files
- [Lint exceptions](docs/lint-exceptions.md) list each disabled lint rule and why
- [Product requirements](docs/product.md) say what the site sells, to whom, and how success is measured
- [Testing](docs/testing.md) explains the checks, what each one enforces, the browser tests, and the screenshots

<!-- /sort:docs -->
