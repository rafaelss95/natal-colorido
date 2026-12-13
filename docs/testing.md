# Testing

## Checks

`npm run check` runs every command below.

- `npm run lint` runs oxlint with the correctness, suspicious, perf, pedantic, and style categories
- `npm run format:check` runs oxfmt, the Astro formatter, and the blank line check for function bodies
- `npm run typecheck` runs the TypeScript compiler
- `npm run check:sorted` checks JSON keys, enum members, type fields, type aliases, constant lists, `.gitignore`, and the marked lists in Markdown files
- `npm run check:line-endings` checks that tracked text files use LF and end with a newline
- `npm run check:source` checks TypeScript, markup, CSS, names, language, visitor copy, dependency pins, and the oxlint configuration
- `npm run check:dead-code` runs knip and fails on a file in `public` or `src/assets` that the site does not use
- `npm run check:built-assets`, after `npm run build`, fails on an image in `src/assets` that no built page shows, such as an image imported into a list that no section reads
- `npm test` runs Vitest and fails under 90% coverage of `source`. The tests of the book routine sit next to their modules in `book/build` and `book/drawing`

## Browser tests

`npm run build` and then `npm run test:browser` open the built site in Chromium at 1440 by 900 and at 390 by 844. The tests click through the theme, the questions, the book, the color mode, the offer, and the exit offer, check the console, and compare every section with the screenshots in `tests/browser/screenshots`.

They also run axe on both themes, keep the first load within a request and byte budget on one origin, and check that the price and the buy button show before scrolling and lead to the checkout. The first run needs `npx playwright install chromium`.

After the build, `npm run check:lighthouse` runs Lighthouse on the phone and desktop presets and fails under 100 for accessibility, best practices, and SEO or under 90 for performance. The performance score moves a few points between runs, so the byte budget is the steady guard.

CI runs the same steps in parallel jobs. The check job runs the static checks and the unit tests. The browser job runs once for each screen in `playwright.config.ts`, desktop, phone, and tablet, at the same time, and only the desktop run checks the built images and runs Lighthouse. The Chromium download is cached between runs. CI runs only when the pull request is ready for review, not on a draft.

When a visual change is intended, run `npm run test:browser:update` on Ubuntu 24.04, or run the Update screenshots workflow on the branch in GitHub Actions. The workflow commits the new screenshots. A commit made by the workflow does not start CI, so push again or rerun CI afterwards.
