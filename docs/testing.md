# Testing

## Checks

`npm run check` runs every command below.

- `npm run lint` runs oxlint with the correctness, suspicious, perf, pedantic, and style categories
- `npm run format:check` runs oxfmt, the Astro formatter, and the blank line check for function bodies
- `npm run typecheck` runs `astro check`, which reads the types in the Astro components and pages and fails on any error, warning, or hint, and then the TypeScript compiler
- `npm run check:sorted` checks JSON keys, enum members, type fields, type aliases, constant lists, `.gitignore`, and the marked lists in Markdown files
- `npm run check:line-endings` checks that tracked text files use LF and end with a newline
- `npm run check:source` checks TypeScript, markup, CSS, names, language, visitor copy, dependency pins, and the oxlint configuration
- `npm run check:dead-code` runs knip and fails on a file in `public` or `src/assets` that the site does not use
- `npm run check:encrypted` fails on a file that `.gitattributes` encrypts and that is committed without encryption
- `npm run check:built-assets`, after `npm run build`, fails on an image in `src/assets` that no built page shows, such as an image imported into a list that no section reads
- `npm test` runs Vitest and fails under 90% coverage of `source`. The tests of the book routine sit next to their modules in `book/build` and `book/drawing`. Vitest shuffles the order of files and tests on every run, so a test that leans on another one fails

Oxlint sets `correctness`, `suspicious`, `perf`, `pedantic`, and `style` to error, with the `eslint`, `typescript`, `unicorn`, `import`, `oxc`, `vitest`, and `jest` plugins. `no-magic-numbers` ignores only `0`, `1`, and `-1`, array indexes, class fields, default values, enum values, numeric types, object property values, type indexes, and the initializer of a named `const`.

Oxfmt formats scripts and ignores `*.css` and `*.astro`. Prettier formats Astro files through `scripts/format-astro.ts`, which then removes blank lines from the markup. Both write single quotes and collapse an object onto one line when it fits.

Stylelint checks every style sheet and every `<style>` block. `.stylelintrc.json` extends `stylelint-config-standard` and adds stricter rules, such as an allowed list of units.

The project rules run inside Stylelint as plugins in `source/stylelint/plugins.ts`, under the `natal-colorido/` prefix, so `npm run lint:styles` reports them with the file and line. Rules that need every file at once, such as keyframes declared in another file, stay in `npm run check:source`.

The project checks read TypeScript with `createSourceFile` from the TypeScript 5.9 compiler.

## Browser tests

`npm run build` and then `npm run test:browser` open the built site in Chromium. The first run needs `npx playwright install chromium webkit`.

The tests run in four projects.

- `desktop` at 1440 by 900
- `iphone` with the iPhone 15 screen, on WebKit, only for the checkout clicks
- `phone` at 390 by 844
- `tablet` at 820 by 1180

The tests click through the theme, the questions, the book, the color mode, the offer, and the exit offer. They also check the console.

### Screenshots

The tests compare every section with the screenshots in `tests/browser/screenshots`. Each screenshot starts at the top of its section, after the animations end, so a section that changes height moves no other screenshot. It is named after the `data-part` of its section, such as `light-offer.png`, so adding or moving a section changes only that section's screenshot.

The last frame of each finished animation is written to its element and the animation is removed. Chromium can keep drawing an element with a finished animation on a layer of its own, where text comes out a little different from one run to the next.

### What the page must keep

- `accessibility.spec.ts` runs axe on both themes
- `card-heights.spec.ts` checks at every width from phone to desktop that cards side by side line up. A card is any rounded surface of at least 140 by 100 pixels outside an `aria-hidden` element. A heading beside a card counts as the top of the column it opens
- `contrast.spec.ts` checks on the phone, the tablet, and the desktop, in both themes, that the prices and the labels of the buy buttons stand out from the painted background, because axe does not judge text over a gradient. It scrolls until the fixed bar shows, so the old price and the deadline of the bar are measured too
- `enlarged-text.spec.ts` checks that every text of the store, the privacy page, and the game stays in its box at 320, 360, and 390 wide, also with letters 30% larger. With letters twice as large the open menu and its backdrop follow the header as it grows, and the price still fits the screen
- `family-fit.spec.ts` and `offer-fit.spec.ts` check that the family photo and the whole book offer fit each screen in `laptop-screens.ts`
- `hero-pair.spec.ts` checks at 1024, 1280, and 1440 wide that the captions under the cover and the game stay on one line, inside the screen, and level with the hero buttons
- `text-with-icon.spec.ts` checks that the drawing of each icon in `TextWithIcon` ends on the line of the text beside it
- `night-stars.spec.ts` checks from phone to desktop that no star of the dark hero touches its text or buttons
- `page-budget.spec.ts` keeps the first load within a request and byte budget on one origin
- `section-lights.spec.ts` checks that the lights of each section hang inside the box that cuts them, because an iPhone cut that box from top to bottom too

Other tests check that the price and the buy button show before scrolling and lead to the checkout.

### Checkout clicks

`checkout-click-iphone.spec.ts` covers Safari and `checkout-click-instagram.spec.ts` covers the Instagram browser. Both run alone in the `iphone` project. They check that a tap on the buy link before PostHog starts does four things.

- Carries a session
- Names the iPhone and the Instagram app
- Sends one beacon
- Still opens the checkout

A tap on WebKit stops the page from loading, the PostHog library included, so PostHog never starts on that page.

To check that the click and the pageview PostHog sends next share one session, one visitor, and one device, the WebKit test uses a click that opens the checkout in a new tab and leaves the store loading. The Chromium projects check the same after a click on the same tab, holding the PostHog library until after the click.

WebKit does not let a test read a beacon body. So `checkout-click-steps.ts` copies the text of each beacon body to the test through a page binding as the page sends it.

### Outside requests

Every context sends the outside requests that no test answers to a closed port on the machine, through the `proxy` option in `playwright.config.ts`. A request that slips past `route` can then never reach a real host.

Chromium and WebKit both let a `sendBeacon` sent on `pagehide`, such as the `$pageleave` of PostHog, slip past `route`. That is how test events once reached production PostHog.

### Store pixel

The store pixel is tested on a production build. Playwright builds the site into `dist-pixel` with the Workers Builds branch set to `main`, the pixel switched on, and a test pixel id, and serves it beside the test build.

`pixel-production.spec.ts` keeps the order of the scripts in the built page. It answers the request for the Meta library with a mock that records each call and blocks every other outside request, so no event reaches Meta, PostHog, or Cloudflare. It covers these cases.

- A first visit that reports the store while the notice is still open
- A refusal that stops later events and blocks the next load
- A returning visitor who accepted
- A reload
- Every buy button with the visit tags
- The price after the offer
- The sample zoom
- The sections seen

## Flaky tests

A test proves a condition, never a delay. Wait for what the visitor would see, with `expect`, `expect.poll`, or a helper such as `gotoAndSettle` in `tests/browser/network-steps.ts`.

`source/checks/flaky-test-rules.ts` reads every file under `tests` and every test beside its module. It fails a test that does any of these.

- Focuses a test with `.only`
- Leans on `Math.random`
- Sets `retries`
- Stops at `page.pause`
- Waits a fixed time with `waitForTimeout` or `setTimeout`
- Waits for `networkidle`

Playwright forbids a focused test everywhere and retries a failed test only in CI. `failOnFlakyTests` makes a test that passes only on a retry fail the run as flaky instead of hiding it.

`npm run test:browser:repeat` runs the browser tests touched by the changes since `origin/main` three times each. CI runs it on a pull request before the full suite, so a new test that passes only sometimes fails there first.

## Lighthouse

After the build, `npm run check:lighthouse` runs Lighthouse on the phone and desktop presets. It fails under 100 for accessibility, best practices, and SEO or under 90 for performance. The performance score moves a few points between runs, so the byte budget is the steady guard.

## Continuous integration

CI runs the same steps in parallel jobs.

- `all-checks` waits for every other job and passes only when none failed. It is the only check that the rule of `main` asks for, so a new job counts without a change on GitHub. `source/checks/workflow-rules.ts` fails when a job is missing from its list
- `browser` runs once for each project in `playwright.config.ts`, all at the same time. Only the desktop run checks the built images and runs Lighthouse. The iphone run installs WebKit and the others Chromium, and each download is cached between runs
- `check` runs the static checks and the unit tests
- `generated` makes again the video, the book, and the drawings when a file they read changed. It fails when one comes out different from the committed file, as `docs/artwork.md` describes
- `pull-request-title` checks that the title is a Conventional Commit
- `secrets` runs `npm run check:secrets`, which scans every commit of the Git history with gitleaks and prints each finding redacted

`npm run install:gitleaks` pins the gitleaks version and checks the download against the checksums of its release. Locally, the scan needs gitleaks installed, so `npm run check` leaves it out.

A workflow only names npm scripts. The logic lives in `scripts` and `source`, in TypeScript, where it has types, lint and tests.

### When it runs

CI skips a draft pull request. A workflow that listens to `pull_request` uses `opened`, `synchronize`, `reopened`, and `ready_for_review`, and each job checks `github.event.pull_request.draft == false`, so the run starts when the pull request leaves draft. A push to `main` still runs. Concurrency cancels the older run for that pull request.

### Updating the screenshots

The Update generated files workflow runs on every pull request that changes more than Markdown. It brings `main` in, makes again the generated files that changed, as `docs/artwork.md` describes, and commits them and the new screenshots. CI fails on the old screenshots until that commit arrives and starts it again.

When a section changes its look, the workflow comments on the pull request with each changed screenshot before and after. Read that comment before the merge. A section that should look the same as on `main` and shows up there is a mistake to fix, and the next push updates the comment.

Two pull requests that change the same section conflict once the first one merges. The Update pull requests workflow runs on each push to `main` and starts the update on every pull request in conflict. The update solves a conflict between generated files by making them again, and fails when another file conflicts.

Do not commit screenshots updated on another machine. They differ from the ones CI takes by about 1% of the pixels, even on Ubuntu 24.04 with the same packages, so CI would reject them.

The workflow pushes with the `TOOLKIT_TOKEN` secret, a fine-grained token of the repository owner that can write the contents of this repository and of `natal-colorido-store`, so its commit starts CI like any push of the owner. Without the secret it pushes with the token of the workflow, and GitHub holds CI on that commit until someone approves it.

### Merging

The Merge pull requests workflow merges the oldest pull request that is ready, so nobody presses the button. `source/merge-readiness.ts` decides. A pull request is ready when all of these hold.

- It is not a draft and comes from a branch of this repository
- It does not conflict with `main`
- Every check on its last commit passed. The latest run is the one that counts. A run that has not started yet is the latest, and `all-checks` has to pass in that run
- No review comment is open, and it has no more checks or review comments than one page
- Its title is a Conventional Commit and does not start with `revert`, since a person decides on undoing an older merge

It merges one at a time and only while CI and Check the live site passed for the current commit of `main`. A missing run counts as still running, so a broken `main` stops the line. Convert a pull request to a draft to hold it.

The pull request that Check the live site opens to undo the last merge is the exception, since it exists to fix a broken `main`. It merges only when the last check of the live site failed for the current commit of `main` and the pages are still broken in three attempts when the workflow opens them again, right before the merge. It needs every check to pass like the others, and it does not wait for review comments, since it only brings back a version that was already live.

The workflow always runs the script of `main`, so a branch cannot change the code that holds the token.

The commit keeps the title and the description of the pull request. `source/merge-message.ts` drops what the tools add to the description, such as the summary of a review bot or the signature of an agent.

The workflow merges with `TOOLKIT_TOKEN`, so the push to `main` starts the other workflows. Without the secret it only lists what is ready.

## What each check enforces

<!-- sort:automated-checks -->

| Check                                     | Rule                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.gitleaks.toml`                          | The secret scan of the Git history, which keeps the default gitleaks rules and allows only the Web Analytics site token and the PostHog project key that every page already shows                                                                                                                                                                                                                                              |
| `.oxlintrc.json`                          | Lint categories, plugins, magic numbers, nesting, file length, and the named identifier deny list                                                                                                                                                                                                                                                                                                                              |
| `.stylelintrc.json`                       | The strict Stylelint rules for style sheets and Astro style blocks, run by `npm run lint:styles`                                                                                                                                                                                                                                                                                                                               |
| `source/checks/abbreviation-rules.ts`     | Names are written in full, except third-party names such as `posthog-js`                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/asset-usage-rules.ts`      | Every file in `public` and `src/assets` is used by the site, run by `npm run check:dead-code`                                                                                                                                                                                                                                                                                                                                  |
| `source/checks/astro-format.ts`           | Astro markup has no blank line and its style blocks keep CSS spacing                                                                                                                                                                                                                                                                                                                                                           |
| `source/checks/blank-line-rules.ts`       | Blank lines after imports, between functions, and never inside a function body                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/boolean-prefix-rules.ts`   | A boolean starts with `is`, `has`, `can`, or `should`                                                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/breakpoint-rules.ts`       | A media query uses a named `@custom-media` breakpoint, run by Stylelint                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/browser-test-rules.ts`     | Browser tests act like a person                                                                                                                                                                                                                                                                                                                                                                                                |
| `source/checks/built-asset-rules.ts`      | Every image in `src/assets` is shown by a built page, not only imported, run by `npm run check:built-assets` after the build                                                                                                                                                                                                                                                                                                   |
| `source/checks/class-rules.ts`            | State is a data attribute instead of an `is-` or `has-` class, and a class name is never built from a value                                                                                                                                                                                                                                                                                                                    |
| `source/checks/commit-message.ts`         | The pull request title is a Conventional Commit subject                                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/component-length-rules.ts` | An Astro component has at most 400 lines                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/component-prop-rules.ts`   | A component takes named props, not a `class`, picks its look with enums, and takes at most one boolean prop                                                                                                                                                                                                                                                                                                                    |
| `source/checks/constant-case-rules.ts`    | A fixed value at the top level of a module is UPPER_SNAKE_CASE, and every other `const` is camelCase                                                                                                                                                                                                                                                                                                                           |
| `source/checks/control-flow-rules.ts`     | Equality on one value is a `switch`, and exclusive tests use `else if`                                                                                                                                                                                                                                                                                                                                                         |
| `source/checks/convention-rules.ts`       | Loops skip with `continue`, lists use `as const`, callbacks use `one`, `other`, and `accumulator`, a single generic is `T`, array chains are fused, two spreads use `flat()`, indexes use destructuring, literal keys use dot notation, empty strings use `.length`, switches are sorted without `default`, no public static readonly field, and no `max` or `min` in names except third-party options such as `maxDiffPixels` |
| `source/checks/copy-rules.ts`             | Copy keys are English camelCase, used, free of icons, and never concatenated or interpolated                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/css-order-rules.ts`        | Custom properties are alphabetical, and other properties are alphabetical where safe, run by Stylelint                                                                                                                                                                                                                                                                                                                         |
| `source/checks/css-override-rules.ts`     | A declaration never overrides another one for the same element across rules, breakpoints, or states, run by Stylelint                                                                                                                                                                                                                                                                                                          |
| `source/checks/css-rules.ts`              | `rem` lengths, color and font variables, borders, comments, and keyframes, run by Stylelint                                                                                                                                                                                                                                                                                                                                    |
| `source/checks/css-selector-rules.ts`     | Selectors start from a class, run by `css-rules.ts`                                                                                                                                                                                                                                                                                                                                                                            |
| `source/checks/css-spacing-rules.ts`      | One blank line between CSS rules, and the formatter leaves it alone, run by Stylelint                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/css-variable-rules.ts`     | Every custom property in use is declared                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/depth-rules.ts`            | Selectors nest at most 3 levels, run by Stylelint, and folders nest at most 3 levels                                                                                                                                                                                                                                                                                                                                           |
| `source/checks/duration-rules.ts`         | A transition or an animation takes its duration and its delay from the duration tokens, run by Stylelint                                                                                                                                                                                                                                                                                                                       |
| `source/checks/file-extension-rules.ts`   | Checks use the helpers in `file-kinds.ts` instead of raw extension tests                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/filename-rules.ts`         | Components are PascalCase, other files and folders are kebab-case, and file names in `public` and `src` are English except route files in `src/pages`                                                                                                                                                                                                                                                                          |
| `source/checks/flaky-test-rules.ts`       | Tests wait for a condition, never a fixed time, the network going quiet, chance, a focused test, or a retry                                                                                                                                                                                                                                                                                                                    |
| `source/checks/font-size-rules.ts`        | A font size uses a token of the font size scale, run by Stylelint                                                                                                                                                                                                                                                                                                                                                              |
| `source/checks/formatter-rules.ts`        | Oxfmt and Prettier write single quotes and collapse objects that fit on one line                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/global-rules.ts`           | No style uses an Astro `:global` escape, run by Stylelint                                                                                                                                                                                                                                                                                                                                                                      |
| `source/checks/hex-color-rules.ts`        | A hex color lives only in a style sheet or in the generated drawing modules                                                                                                                                                                                                                                                                                                                                                    |
| `source/checks/href-rules.ts`             | Internal links are root relative and a hash follows a page path or is the skip link                                                                                                                                                                                                                                                                                                                                            |
| `source/checks/identifier-rules.ts`       | An `id` is the skip target or the target of a reference                                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/import-rules.ts`           | Imports use `#` subpaths and do not form a cycle                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/key-number-rules.ts`       | A numeric constant at the top level of a file in `scripts`, `source`, `src`, or `tests` is not used only as the whole value of one object property or one markup or component attribute, because the key already says what the number is                                                                                                                                                                                       |
| `source/checks/language-rules.ts`         | Code and docs are American English outside `source/copy.ts` and the route names                                                                                                                                                                                                                                                                                                                                                |
| `source/checks/layer-rules.ts`            | A `z-index` uses a layer token named after what it lifts, run by Stylelint                                                                                                                                                                                                                                                                                                                                                     |
| `source/checks/letter-spacing-rules.ts`   | Letter spacing uses a letter spacing token, run by Stylelint                                                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/lighthouse-rules.ts`       | Lighthouse scores 100 for accessibility, best practices, and SEO and at least 90 for performance, run by `npm run check:lighthouse`                                                                                                                                                                                                                                                                                            |
| `source/checks/line-ending-rules.ts`      | Text files use LF and end with a newline                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/line-height-rules.ts`      | A line height uses a line height token, run by Stylelint                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/margin-rules.ts`           | Margins only center a block, come from the reset, or shorten a scrollbar track, run by Stylelint                                                                                                                                                                                                                                                                                                                               |
| `source/checks/markup-rules.ts`           | Markup has no comment, inline style, literal copy, blank line, unsorted attribute, `img`, or undescribed disabled control                                                                                                                                                                                                                                                                                                      |
| `source/checks/motion-rules.ts`           | Movement sits inside `prefers-reduced-motion`, and a component takes its hover movement from `animations.css`                                                                                                                                                                                                                                                                                                                  |
| `source/checks/oxlint-rules.ts`           | Recommended lint settings stay on, and every disabled rule has a row in `lint-exceptions.md`                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/package-rules.ts`          | Direct dependencies are pinned to exact versions                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/polarity-rules.ts`         | Names and classes are positive                                                                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/price-rules.ts`            | Only `CompareAtPrice` strikes a price and only `Price` shows the current price                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/quantity-rules.ts`         | A numeric constant names its concept and its unit                                                                                                                                                                                                                                                                                                                                                                              |
| `source/checks/radius-rules.ts`           | A corner radius uses a radius token, run by Stylelint                                                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/render-rules.ts`           | Markup renders after a boolean condition and picks between enum members with a switch                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/rule-order-rules.ts`       | Rules and imports are alphabetical, media queries sit inside rules, and keyframes come last, run by Stylelint                                                                                                                                                                                                                                                                                                                  |
| `source/checks/sorted.ts`                 | JSON keys, enum members, type fields, type aliases, lists, and marked Markdown lists are sorted                                                                                                                                                                                                                                                                                                                                |
| `source/checks/spacing-rules.ts`          | A gap or a padding uses a token of the spacing scale, run by Stylelint                                                                                                                                                                                                                                                                                                                                                         |
| `source/checks/svg-rules.ts`              | A public SVG has one root and no comment                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/switch-case-rules.ts`      | A switch case in Astro markup has no braces unless it declares a variable, the same rule oxlint applies to scripts                                                                                                                                                                                                                                                                                                             |
| `source/checks/test-file-rules.ts`        | A Vitest file is named after the module it tests                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/typescript-rules.ts`       | Types, uppercase enums, no comments, no inline style, and no literal copy                                                                                                                                                                                                                                                                                                                                                      |
| `source/checks/value-rules.ts`            | Absent values are `null`, object types are named, and `const` declarations stay together                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/workflow-rules.ts`         | Workflows carry no code, pull request ones skip drafts and cancel older runs, and `all-checks` waits for every job                                                                                                                                                                                                                                                                                                             |
| `source/stylelint/plugins.ts`             | The project CSS checks run as Stylelint rules: breakpoints, custom property order, depth, duration tokens, font size tokens, `:global` escapes, layer tokens, letter spacing tokens, line height tokens, margins, motion, property order, radius tokens, rule order, rule spacing, spacing tokens, unique declarations, and values                                                                                             |
| `tests/browser/content-security.spec.ts`  | The page runs without breaking its content security policy                                                                                                                                                                                                                                                                                                                                                                     |

<!-- /sort:automated-checks -->
