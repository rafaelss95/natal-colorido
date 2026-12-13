# Coding standards

These rules apply to every change in this repository.

## Stack

The site is an Astro app deployed on Cloudflare Workers. The Node version lives in `.node-version`.

## Language

Write code, file names, test titles, docs, commits, and logs in American English.

Use `color`, not `colour`. Use `center`, not `centre`. Use `gray`, not `grey`. Use `-ize`, not `-ise`. Use `behavior`, not `behaviour`. Use `canceled`, not `cancelled`. Use `catalog`, not `catalogue`. Use `favorite`, not `favourite`. Use `license`, not `licence`.

Text shown to visitors lives in `source/copy.ts` and may be Portuguese. Route files in `src/pages`, their dynamic segments, and the URLs they publish are Portuguese too. Everything else stays in English.

Do not abbreviate names. Write `configuration`, not `config`. Write `maximum` and `minimum`, not `max` and `min`. The allowed abbreviations are `alt`, `css`, `faq`, `href`, `html`, `id`, `json`, `og`, `src`, and `url`.

Do not use an em dash in prose. Do not use a semicolon in prose. Do not use bold or capitals for emphasis in the middle of a sentence. Use a period or a comma and start a new sentence when you need a break.

## Visitor copy

`source/copy.ts` exports `copy`. Visible text lives in `copy.text` under English camelCase keys. Every key is used somewhere, either as `copy.text.key` or as a quoted key in a static map. Markup and scripts read `copy.text` instead of writing literal text.

Do not concatenate or interpolate copy text. A text that needs a value is a parameterized key with placeholders such as `{count}`.

Copy has no emoji or icon characters. An icon is an SVG component.

Copy uses one word family for each idea. What the child does uses the verb pintar, as in pinte and pintado. The verb colorir appears only in the product category, livro de colorir, which is the term people search for. The word colorido is the brand name and also names the colored version of the samples.

## Comments

Do not write comments in code, style sheets, markup, or JSON configuration.

`.oxlintrc.json` is plain JSON. The reason a lint rule is off lives in [lint-exceptions.md](lint-exceptions.md).

## Imports

Import a project file through a `#` subpath declared in `package.json`. Do not use a relative import. Modules do not import each other in a cycle.

## TypeScript

The TypeScript package is 5.9. The checks walk `createSourceFile` from that compiler.

Use `type`, not `interface`. Name every object type with a `type` alias. Do not nest an object type inline.

Use an `enum` for a fixed set of values. Do not use a union of literals. Enum members are uppercase.

Declare type aliases at the end of the file, in alphabetical order, after classes and errors. Sort enum members, the fields of a `type` alias, and object keys.

Use `switch` instead of a chain of `if` tests on one value. Sort its cases alphabetically and do not add a `default`. Sequential `if` tests that exclude each other on the same value use `else if`, after any leading guard that returns, throws, continues, or breaks.

Do not nest a ternary.

Skip the rest of a loop iteration with `if (...) { continue; }` instead of wrapping the whole loop body in an `if`.

Write a literal list with `as const` instead of annotating it. A parameter is `ReadonlyArray<T>` unless the function changes it.

Fuse a chain of array methods such as `filter` and `map` into one pass when the intermediate array is thrown away. Use a `for` loop with `push` when the fused callback would be hard to read. Use `flat()` instead of two or more spreads in one array.

Read a match or a split with array destructuring instead of `match[1]` or `parts[0]`.

Name things in full. A collection is plural. A number ends in `Count` or `Number`. A name is positive. Invert the condition instead of using a negative name. A boolean starts with `is`, `has`, `can`, or `should`. A comparator takes `(one, other)`. A `reduce` callback calls its first argument `accumulator`. A single generic is `<T>`.

Do not expose a `public static readonly` field. Keep the constant private and expose it through a camelCase method with the same name.

A numeric constant is named for what it measures. A duration names its time unit, such as `IN_MILLISECONDS` or `IN_SECONDS`. A size names its unit, such as `IN_REM`, `IN_PIXELS`, or `IN_PERCENT`. Two concepts that share a value still get two constants. A name such as `numberThree`, `three`, or `value3` fails the check.

Compare with `.length === 0` instead of an empty string.

A function returns `null` for an absent value. It does not return or assign `undefined`, and it compares with `== null` instead of `=== undefined`.

A function, method, arrow, callback, and test body has no blank line inside it. A blank line between top level functions stays. Consecutive `const` declarations have no blank line between them. A blank line follows the import block.

Keep nesting at most 3 levels. That covers JavaScript blocks, nested callbacks, CSS selectors, and folders below a root such as `src`.

## Markup

Do not leave a blank line inside HTML markup. Sort the attributes of each element alphabetically.

Do not use an inline style.

An element has an `id` only when it is the skip link target `content`, when a `for`, `aria-controls`, `aria-labelledby`, `aria-describedby`, or `aria-errormessage` attribute points at it, or when a page anchor such as `"/#livro"` names it. Every other hook is `data-part`. Scripts find it with `querySelector`.

Represent interactive state with data attributes, such as `data-open` or `data-tone`, not an `is-` or `has-` class.

Use the Astro `Image` component instead of `img`.

A section that the navigation links to uses the navigation label as its eyebrow, through the same copy key, and its `id` is that label written as a lowercase slug without accents or a leading article: `navigationBook` is `#livro`, `navigationDrawings` is `#desenhos`, `navigationHowItWorks` is `#como-funciona`, and `navigationQuestions` is `#duvidas`. So the menu item, the section title, and the address always say the same thing.

An internal `href` starts with `/`. External links stay absolute. A `#` in an internal `href` follows a page path, as in `/#livro`. The skip link `href="#content"` is the only bare hash.

A disabled control uses `cursor: not-allowed` and explains why it is disabled through `aria-describedby`.

## Components

A component does not accept a `class` prop. It takes props that name the choice, such as `width={ButtonWidth.FULL}` or `isInline`, and sets its own classes from them. A parent that needs to place a component wraps it in its own element. The Astro `Image` component is the exception, because it renders a single `img`.

A component keeps its own rules in its `<style>` block and imports its own behavior from `src/scripts` in a `<script>` block. Each script handles one feature, such as `faq.ts` or `book.ts`, and shared helpers live in `elements.ts`. An element made at runtime is cloned from a `<template>` in the component, so the scoped styles reach it.

Both pages build on `BaseLayout.astro`, which holds the document head, the fonts, the theme script, the `.store` shell, and the scripts every page needs: `game-shortcut.ts`, `press.ts`, and `theme.ts`.

- `GameLayout.astro` adds the game script and wraps the game screens in the main landmark. The game shows the shared footer at the end of the drawing list
- `StoreLayout.astro` adds the navigation, the buy bar, the exit offer, and the scripts of the store page: lazy images, mobile menu, navigation, reveal, and session replay

`shortcuts.ts` runs an action when a word is typed on the page, such as `jogo` for the game and `oferta` for the exit offer.

`press.ts` gives every button and link a short spring when it is pressed, by mouse, touch, or keyboard. A raised button that already sinks when pressed carries `data-press="own"`, so it keeps only its own press.

The mobile menu is a native popover, so the browser handles closing it with Escape or a tap outside.

### Shared components

Repeated UI has one component, and a section uses it instead of styling its own copy.

- `Button.astro` for a raised button
- `BuyButton.astro` for the checkout button
- `CloseButton.astro` for the close button of a dialog
- `Dialog.astro` for the dialog shell
- `DrawingCard.astro` for a drawing with its caption, on the store and in the game
- `LoopVideo.astro` for a silent video that loops while it is on screen, with its pause button and captions, run by `loop-video.ts`
- `PageScrollIndicator.astro` for the scroll indicator of touch screens
- `PaperCard.astro` for the paper surface under a drawing and under the book viewer, full bleed in both, so the drawing and the book reach the top and the sides of the card
- `SegmentedControl.astro` for a choice between modes, tabs, or filters
- `SiteFooter.astro` and `SiteHeader.astro` for the footer and the header of both pages
- `SkipLink.astro` for the link that jumps to the main content of both pages

### Game

The game scripts split by concern.

- `game-canvas.ts` paints regions
- `game-drawings.ts` runs the drawing list
- `game-effects.ts` holds the celebrations
- `game-painting.ts` runs a drawing
- `game-storage.ts` saves progress
- `game-swatch-tip.ts` names a color or tool under the mouse when its name is not on screen
- `game-view.ts` handles zoom and gestures

On wide screens in landscape the drawing sits in a card, with the toolbar on top and the colors at its side. `game-view.ts` places that card from the fitted size of the drawing.

`src/assets/game-files.ts` finds the drawing files with `import.meta.glob`, so the page links each file and fetches it only when the drawing opens. `src/assets/game-data.ts` imports the data module of a drawing the same way.

## Style sheets

Global styles live in `src/styles`, one concern per file.

- `animations.css` holds the shared reveal, fade, and hover animations
- `breakpoints.css` names the breakpoints, `--touch-screen` for a screen driven by touch, and the two layouts of the drawing screen: `--card-layout` for wide screens in landscape and `--stacked-layout` for every other screen. The override check knows these two never overlap
- `layout.css` holds the container, the section spacing, and `.page-scroller`, the scrolling area of both pages, whose scrollbar stops above the footer
- `media.css` sizes page art
- `reset.css` sets element defaults
- `theme.css` holds the light and dark colors
- `tokens.css` holds the design tokens

`main.css` only imports these files, in alphabetical order. That order is safe because the files do not compete. Each one styles its own selectors, and the reset uses only element selectors, which any class outweighs. A new global rule that would override a rule in another file belongs in that file instead.

A global class never sets a property that a component sets on the same element. `scopedStyleStrategy: 'where'` gives a global class and a scoped class the same weight, so the CSS order would pick the winner, and that order changes when scripts or components change. So `.tooltip` leaves `position` to the element that carries it.

A touch screen draws its own scroll indicator over the page and ignores the margin of the scrollbar track, in Chrome on an iPhone as well. So on `--touch-screen` the scroller hides that indicator, and `PageScrollIndicator.astro` draws a thin one that fades in while the page scrolls and ends above the footer, placed by `page-scroll-indicator.ts` from `source/scroll-thumb.ts`.

A color that changes with the theme is a token with its light value on `.store[data-theme="light"]` and its dark value on `.store[data-theme="dark"]` in `theme.css`. A token that is the same in both themes sits on `.store`. Components use the token and do not add a dark theme rule.

Name a token by its role or by the color it holds, as in `--background`, `--text-soft`, or `--pine-ink`. Do not prefix tokens with the project name. Delete a token nothing reads.

Style elements with classes or element selectors. Do not style an id selector. A document wide pseudo-element such as `::selection` may stand alone. Structural pseudo-classes such as `:last-child` count as a selector anchor.

Use CSS custom properties for colors and fonts. A hex color lives only in a style sheet, except in the drawing modules of `src/assets/game`, which the book routine writes with the colors of each drawing. Every custom property in use is declared.

Space elements with `gap` on their flex or grid container, never with margins. Where the space changes between siblings, group them in a wrapper with its own `gap`. The only margins allowed are `margin-inline: auto` to center a block and the zero margin in `reset.css`. An optical nudge uses `translate` or padding, and an overlap uses relative positioning.

Use `rem` for lengths, including borders. Do not use `px`. Use `em` only for `letter-spacing`, where the spacing follows the font size.

Name breakpoints with `@custom-media` and use those names in `@media`. Do not write a raw width in a media query. The open breakpoints `--tablet-screen`, `--laptop-screen`, and `--desktop-screen` start at a width, and `--phone-screen`, `--below-laptop-screen`, and `--below-desktop-screen` end at one, so two queries can split the widths into bands that never overlap.

Define `@keyframes` for every animation name. Choose animation behavior by interaction. When the styles animate or transition, the motion sits inside `prefers-reduced-motion: no-preference`, and any gentler version sits inside `prefers-reduced-motion: reduce`.

Hover motion follows one rule, and its classes live in `animations.css` next to the reveal they share a transition with. A card is a surface that groups content, such as a feature card, a paper card, the price card, the FAQ list, the family photo, the paint by number stage, or the final call to action.

Every card carries `hover-lift`, so on hover it rises 0.375rem and gains a soft shadow over 0.25s. The card sets its resting shadow in `--card-shadow` and leaves `box-shadow` to `hover-lift`. A photo, drawing, cover, or video inside a card carries `hover-zoom` and scales to 1.04 inside a frame that clips it while the card is hovered.

An icon that marks a card or a row carries `hover-tilt` and tilts while the `hover-group` around it is hovered. A surface inside a card moves with its card and does not lift on its own. Buttons, links, tabs, and thumbnails are controls, not cards. They keep their own hover color and the press spring from `press.ts`.

The hero is not a card, so its cover and floating drawings keep only their float. The motion runs only where `hover: hover` matches. With reduced motion nothing moves, and a hovered card only gains its shadow. A component uses these classes instead of writing its own hover motion.

Do not use Astro `:global` escapes by default. Only `:root` and `[data-*]` state may cross into a component. Each new exception must name the runtime or component boundary that prevents a local selector. A shared visual style is not, by itself, a reason to add `:global`.

CSS, including a `<style>` block, keeps one blank line between sibling rules and at-rules. The first rule in a block has none before it. Two blank lines in a row are not allowed. Oxfmt and Prettier write single quotes in scripts and collapse an object onto one line when it fits. Oxfmt ignores `*.css` and `*.astro`. Astro files are formatted by Prettier through `scripts/format-astro.ts`, which then removes blank lines from the markup.

Stylelint checks every style sheet and every `<style>` block with a strict configuration. `.stylelintrc.json` extends `stylelint-config-standard` and adds stricter rules, such as no `!important` outside the reset, no id selectors, no named colors, and an allowed list of units.

The project rules below run inside Stylelint as plugins in `source/stylelint/plugins.ts`, under the `natal-colorido/` prefix, so `npm run lint:styles` reports them with the file and line. Rules that need every file at once, such as keyframes declared in another file, stay in `npm run check:source`. A disable comment is not allowed, because style sheets have no comments.

Rules in a style sheet or `<style>` block are alphabetical by selector, and numbers in a selector sort by value, so `:nth-child(2)` comes before `:nth-child(10)`. A media query goes inside the rule it changes, never at the top level, so a rule and its breakpoints sit together and the build flattens them with `postcss-nesting`. `@keyframes` come after the rules, alphabetical by name.

A declaration never overrides another declaration for the same element. The browser devtools strike out an overridden style, and the struck lines hide which rule is in charge. Write each condition so only one rule can match. Split a value by breakpoint into bands such as `--phone-screen` and `--tablet-screen` instead of a base value and a wider override.

Put a state on both sides, with `:not(...)` on one rule and the attribute or pseudo-class on the other, or with two different attribute values. Pair a hover rule with `:not(:hover)`, and give `:hover` a `(hover: none)` fallback, because a tap leaves touch screens in the hover state. Pair `prefers-reduced-motion: no-preference` with `reduce`.

Cards placed side by side line up at the top and at the bottom. When one side holds a single card and the other a stack, the stack as a whole matches it. Let the shorter card stretch and center its content instead of leaving a gap. `tests/browser/card-heights.spec.ts` checks this at every width from phone to desktop.

It treats as a card any rounded surface of at least 140 by 100 pixels. A decorative card that floats out of line on purpose sits inside an `aria-hidden` element, and the check skips it.

Custom properties in a style rule are alphabetical by name. Other properties in the same rule are alphabetical only while that order leaves the computed style the same. A shorthand stays before the longhand that follows it, and a repeated property keeps its place.

## Files

Name files and folders in English, except the Portuguese route files in `src/pages`. Components in `src/components`, `src/layouts`, and `src/sections` are PascalCase. Every other file is kebab-case.

Tracked text files use LF and end with a newline. `.gitattributes` keeps Git from converting them.

An SVG in `public` holds one `svg` root and no comment.

Pick the image format by what the image is:

- SVG for icons, the logo and the favicon, since they are drawn shapes that stay sharp at any size. Icons are Astro components, not files.
- WebP for page art and thumbnails, made by the Astro `Image` component or `getImage` at the size the page shows them.
- JPEG for photos kept as sources in `src/assets`, which Astro serves as WebP, and for `public/share-image.jpg`, since some apps that build link previews do not read WebP.
- PNG only where every pixel color must stay exact, such as the region maps of the game, which a lossy format would blur into wrong regions.

## Sorting

Sort JSON keys, enum members, `type` fields, type aliases, constant string and path lists in `scripts`, `source`, and `src`, `.gitignore` entries, and the lists between sort markers in Markdown files. `package-lock.json` is generated and is not sorted by hand.

`npm run check:sorted` enforces that order. Oxfmt sorts imports.

## Tests

Use `test`, not `it`, for a test case. Vitest files end in `.test.ts`. A Vitest file tests one module and mirrors its path, so `tests/checks/css-rules.test.ts` tests `source/checks/css-rules.ts`. Vitest fails when coverage of `source` is under 90%.

Browser tests end in `.spec.ts`, one file per feature, named after the script in `src/scripts` it exercises where there is one, as in `tests/browser/faq.spec.ts`. They use `getByRole`, `getByLabel`, and `getByText`. Drive the page with clicks, keys, dragging, and hover. Do not force a pointer action or dispatch a synthetic event.

A test may read `getAnimations()`, `getComputedStyle()`, `scrollWidth`, `clientWidth`, or `getBoundingClientRect()` to check motion or layout. It may not use that read to click, dispatch an event, or change state.

## Verification

Run `npm run check` before handing off a change. When the page changes, also run `npm run build` and `npm run test:browser`, and update the screenshots only for an intended visual change. For a reported UI regression, add a browser test that reproduces the behavior.

After changing visible layout or interaction, inspect the affected page in a browser at the relevant viewport and theme. Check both themes when the changed styles are shared. Review the browser console and the final diff. If a browser check cannot run, report the blocker and do not claim visual verification.

GitHub Actions skips a draft pull request. A workflow that listens to `pull_request` uses `opened`, `synchronize`, `reopened`, and `ready_for_review`. Each job checks `github.event.pull_request.draft == false`, so the run starts when the pull request leaves draft. A push to `main` still runs. Concurrency cancels the older run for that pull request.

Oxlint sets `correctness`, `suspicious`, `perf`, `pedantic`, and `style` to error. The plugins are `eslint`, `typescript`, `unicorn`, `import`, `oxc`, `vitest`, and `jest`. `no-magic-numbers` ignores only `0`, `1`, and `-1`, array indexes, enum values, and the initializer of a named `const`. Every other number is a named constant. Files stay under 1000 lines.

## Dependencies and commits

Pin every direct dependency to an exact version in `package.json`. A range such as `^1.2.3` fails the check. Commit `package-lock.json`.

Pull requests are squash merged, and the squash commit takes the pull request title. So the title must follow Conventional Commits with one of these types, and CI checks it. Commits inside a branch are not checked.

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

## Automated checks

<!-- sort:automated-checks -->

| Check                                    | Rule                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.oxlintrc.json`                         | Lint categories, plugins, magic numbers, nesting, file length, and the named identifier deny list                                                                                                                                                                                                                                                                                                                              |
| `.stylelintrc.json`                      | The strict Stylelint rules for style sheets and Astro style blocks, run by `npm run lint:styles`                                                                                                                                                                                                                                                                                                                               |
| `source/checks/abbreviation-rules.ts`    | Names are written in full, except third-party names such as `posthog-js`                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/asset-usage-rules.ts`     | Every file in `public` and `src/assets` is used by the site, run by `npm run check:dead-code`                                                                                                                                                                                                                                                                                                                                  |
| `source/checks/astro-format.ts`          | Astro markup has no blank line and its style blocks keep CSS spacing                                                                                                                                                                                                                                                                                                                                                           |
| `source/checks/blank-line-rules.ts`      | Blank lines after imports, between functions, and never inside a function body                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/boolean-prefix-rules.ts`  | A boolean starts with `is`, `has`, `can`, or `should`                                                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/breakpoint-rules.ts`      | A media query uses a named `@custom-media` breakpoint, run by Stylelint                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/browser-test-rules.ts`    | Browser tests act like a person                                                                                                                                                                                                                                                                                                                                                                                                |
| `source/checks/built-asset-rules.ts`     | Every image in `src/assets` is shown by a built page, not only imported, run by `npm run check:built-assets` after the build                                                                                                                                                                                                                                                                                                   |
| `source/checks/class-rules.ts`           | State is a data attribute instead of an `is-` or `has-` class                                                                                                                                                                                                                                                                                                                                                                  |
| `source/checks/commit-message.ts`        | The pull request title is a Conventional Commit subject                                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/component-prop-rules.ts`  | A component takes named props, not a `class`                                                                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/control-flow-rules.ts`    | Equality on one value is a `switch`, and exclusive tests use `else if`                                                                                                                                                                                                                                                                                                                                                         |
| `source/checks/convention-rules.ts`      | Loops skip with `continue`, lists use `as const`, callbacks use `one`, `other`, and `accumulator`, a single generic is `T`, array chains are fused, two spreads use `flat()`, indexes use destructuring, literal keys use dot notation, empty strings use `.length`, switches are sorted without `default`, no public static readonly field, and no `max` or `min` in names except third-party options such as `maxDiffPixels` |
| `source/checks/copy-rules.ts`            | Copy keys are English camelCase, used, free of icons, and never concatenated or interpolated                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/css-order-rules.ts`       | Custom properties are alphabetical, and other properties are alphabetical where safe, run by Stylelint                                                                                                                                                                                                                                                                                                                         |
| `source/checks/css-override-rules.ts`    | A declaration never overrides another one for the same element across rules, breakpoints, or states, run by Stylelint                                                                                                                                                                                                                                                                                                          |
| `source/checks/css-rules.ts`             | Selectors, `rem` lengths, color and font variables, borders, comments, and keyframes, run by Stylelint                                                                                                                                                                                                                                                                                                                         |
| `source/checks/css-spacing-rules.ts`     | One blank line between CSS rules, and the formatter leaves it alone, run by Stylelint                                                                                                                                                                                                                                                                                                                                          |
| `source/checks/css-variable-rules.ts`    | Every custom property in use is declared                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/depth-rules.ts`           | Selectors nest at most 3 levels, run by Stylelint, and folders nest at most 3 levels                                                                                                                                                                                                                                                                                                                                           |
| `source/checks/file-extension-rules.ts`  | Checks use the helpers in `file-kinds.ts` instead of raw extension tests                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/filename-rules.ts`        | Components are PascalCase, other files and folders are kebab-case, and file names in `public` and `src` are English except route files in `src/pages`                                                                                                                                                                                                                                                                          |
| `source/checks/formatter-rules.ts`       | Oxfmt and Prettier write single quotes and collapse objects that fit on one line                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/global-rules.ts`          | Astro `:global` escapes stay on `:root` and `[data-*]` state, run by Stylelint                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/hex-color-rules.ts`       | A hex color lives only in a style sheet or in the generated drawing modules                                                                                                                                                                                                                                                                                                                                                    |
| `source/checks/href-rules.ts`            | Internal links are root relative and a hash follows a page path or is the skip link                                                                                                                                                                                                                                                                                                                                            |
| `source/checks/identifier-rules.ts`      | An `id` is the skip target or the target of a reference                                                                                                                                                                                                                                                                                                                                                                        |
| `source/checks/import-rules.ts`          | Imports use `#` subpaths and do not form a cycle                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/language-rules.ts`        | Code and docs are American English outside `source/copy.ts` and the route names                                                                                                                                                                                                                                                                                                                                                |
| `source/checks/lighthouse-rules.ts`      | Lighthouse scores 100 for accessibility, best practices, and SEO and at least 90 for performance, run by `npm run check:lighthouse`                                                                                                                                                                                                                                                                                            |
| `source/checks/line-ending-rules.ts`     | Text files use LF and end with a newline                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/margin-rules.ts`          | Margins only center a block, come from the reset, or shorten a scrollbar track, run by Stylelint                                                                                                                                                                                                                                                                                                                               |
| `source/checks/markup-rules.ts`          | Markup has no comment, inline style, literal copy, blank line, unsorted attribute, `img`, or undescribed disabled control                                                                                                                                                                                                                                                                                                      |
| `source/checks/motion-rules.ts`          | Styles that animate have a `prefers-reduced-motion: reduce` rule                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/oxlint-rules.ts`          | Recommended lint settings stay on, and every disabled rule has a row in `lint-exceptions.md`                                                                                                                                                                                                                                                                                                                                   |
| `source/checks/package-rules.ts`         | Direct dependencies are pinned to exact versions                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/polarity-rules.ts`        | Names and classes are positive                                                                                                                                                                                                                                                                                                                                                                                                 |
| `source/checks/quantity-rules.ts`        | A numeric constant names its concept and its unit                                                                                                                                                                                                                                                                                                                                                                              |
| `source/checks/rule-order-rules.ts`      | Rules and imports are alphabetical, media queries sit inside rules, and keyframes come last, run by Stylelint                                                                                                                                                                                                                                                                                                                  |
| `source/checks/sorted.ts`                | JSON keys, enum members, type fields, type aliases, lists, and marked Markdown lists are sorted                                                                                                                                                                                                                                                                                                                                |
| `source/checks/svg-rules.ts`             | A public SVG has one root and no comment                                                                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/test-file-rules.ts`       | A Vitest file is named after the module it tests                                                                                                                                                                                                                                                                                                                                                                               |
| `source/checks/typescript-rules.ts`      | Types, uppercase enums, no comments, no inline style, and no literal copy                                                                                                                                                                                                                                                                                                                                                      |
| `source/checks/value-rules.ts`           | Absent values are `null`, object types are named, and `const` declarations stay together                                                                                                                                                                                                                                                                                                                                       |
| `source/checks/workflow-rules.ts`        | Pull request workflows skip drafts and cancel older runs                                                                                                                                                                                                                                                                                                                                                                       |
| `source/stylelint/plugins.ts`            | The project CSS checks run as Stylelint rules: breakpoints, custom property order, depth, `:global` escapes, margins, property order, rule order, rule spacing, unique declarations, and values                                                                                                                                                                                                                                |
| `tests/browser/content-security.spec.ts` | The page runs without breaking its content security policy                                                                                                                                                                                                                                                                                                                                                                     |

<!-- /sort:automated-checks -->
