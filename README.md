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
- `npm run check:dead-code` runs knip
- `npm test` runs Vitest and fails under 90% coverage of `source`
- `npm run check:commits` checks commit subjects since `origin/main`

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
