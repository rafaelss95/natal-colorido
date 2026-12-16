# Coding standards

These rules apply to every change in this repository. [Architecture](architecture.md) says where each part lives, and [Testing](testing.md) lists the checks that enforce these rules.

## Language

Write code, file names, test titles, docs, commits, and logs in American English.

Use `color`, not `colour`. Use `center`, not `centre`. Use `gray`, not `grey`. Use `-ize`, not `-ise`. Use `behavior`, not `behaviour`. Use `canceled`, not `cancelled`. Use `catalog`, not `catalogue`. Use `favorite`, not `favourite`. Use `license`, not `licence`.

Text shown to visitors lives in `source/copy.ts` and may be Portuguese. Route files in `src/pages` and the URLs they publish are Portuguese too. A dynamic segment such as `[drawing]` is a name in code, so it stays in English, like everything else.

Do not abbreviate names. Write `configuration`, not `config`. Write `maximum` and `minimum`, not `max` and `min`. The allowed abbreviations are `alt`, `css`, `faq`, `href`, `html`, `id`, `json`, `og`, `src`, and `url`.

Do not use an em dash in prose. Do not use a semicolon in prose. Do not use bold or capitals for emphasis in the middle of a sentence. Use a period or a comma and start a new sentence when you need a break.

## Visitor copy

`source/copy.ts` exports `copy`. Visible text lives in `copy.text` under English camelCase keys. Every key is used somewhere, either as `copy.text.key` or as a quoted key in a static map. Markup and scripts read `copy.text` instead of writing literal text.

Do not concatenate or interpolate copy text. A text that needs a value is a function exported by `source/copy.ts` that takes the value as a typed parameter, such as `coverLead(drawingCount)`. Texts in `copy.text` and `bookCopy.text` have no placeholders. A function that takes a count writes it with `countedText` or `countForm` from `source/counted-text.ts`, so the noun and every word that agrees with it take the singular for one, as in `countedText(drawingCount, 'desenho', 'desenhos')`. A function whose count can be zero returns its own text for zero, such as `if (drawingCount === 0) { return 'Nenhum desenho pintado'; }`, so the empty case reads as a sentence and not as a number.

Copy has no emoji or icon characters. An icon is an SVG component. The legal marks © and ® are text, not icons, so they are allowed.

What the copy says, and the words it uses, follow [Product requirements](product.md).

## Comments

Do not write comments in code, style sheets, markup, or JSON configuration.

`.oxlintrc.json` is plain JSON. The reason a lint rule is off lives in [lint-exceptions.md](lint-exceptions.md).

## Imports

Import a project file through a `#` subpath declared in `package.json`. Do not use a relative import. Modules do not import each other in a cycle.

## TypeScript

Use `type`, not `interface`. Name every object type with a `type` alias. Do not nest an object type inline.

Use an `enum` for a fixed set of values. Do not use a union of literals. Enum members are uppercase.

Declare type aliases at the end of the file, in alphabetical order, after classes and errors. Sort enum members, the fields of a `type` alias, and object keys.

Use `switch` instead of a chain of `if` tests on one value. Sort its cases alphabetically and do not add a `default`. A case has no braces, unless it declares a variable and needs its own block. Sequential `if` tests that exclude each other on the same value use `else if`, after any leading guard that returns, throws, continues, or breaks.

Do not nest a ternary.

Every number other than `0`, `1`, and `-1` is a named constant, except array indexes and enum values.

A `const` at the top level of a module names a fixed value in UPPER_SNAKE_CASE: a number, a string, a date built from a string, or arithmetic over such constants, `Math`, and `Number`, as in `CHECKOUT_URL` or `FLAKE_COUNT`. Every other `const` is camelCase. That covers a boolean, which takes a prefix such as `is`, a list, an object, a `Set`, a `Map`, a pattern, a function, and a value computed when the code runs. A framework export such as the `GET` of an Astro route keeps the name the framework expects.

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

A section that the navigation links to uses the navigation label as its eyebrow, through the same copy key, and its `id` is that label written as a lowercase slug without accents or a leading article, so `navigationBook` is `#livro`. The menu item, the section title, and the address always say the same thing.

An internal `href` starts with `/`. External links stay absolute. A `#` in an internal `href` follows a page path, as in `/#livro`. The skip link `href="#content"` is the only bare hash.

A disabled control uses `cursor: not-allowed` and explains why it is disabled through `aria-describedby`.

A condition before `&&` in markup is a boolean, a comparison, or a negation, as in `{items.length > 0 && <List />}`, because a number such as `0` would print itself. Markup that picks between members of one enum uses a `switch`, in the frontmatter or in the template, instead of comparing the value twice.

## Components

A component does not accept a `class` prop. It takes props that name the choice, such as `width={ButtonWidth.FULL}`, and sets its own classes from them. It maps each enum member to its class by name, as in `const widthClasses = { [ButtonWidth.FULL]: 'buy-width-full' } satisfies Record<ButtonWidth, string>`, and never builds a class name from the value, so a search for the class finds where it is set and a new member fails the type check until it has a class. A member that keeps the base look maps to `null`, so the page carries no class without a style. A prop that picks a look is an enum, so two choices can never contradict each other. A boolean prop only turns a state on or off, such as `isOpen`, and a component takes at most one. A parent that needs to place a component wraps it in its own element. The Astro `Image` component is the exception, because it renders a single `img`.

A primary button comes after the secondary one: on the right when they sit side by side, and below when they stack on a phone. The markup keeps that order and the style sheet never reverses it, since `.stylelintrc.json` refuses a reversed `flex-direction` or `flex-flow`, so the order a screen reader and the Tab key follow is the order the eye sees.

Repeated UI has one component, and a page or section uses it instead of styling its own copy. A button or a link that shows only an icon is an `IconButton`, so it always has a tooltip and the same hover and press as the others.

A component keeps its own rules in its `<style>` block and imports its own behavior from `src/scripts` in a `<script>` block. Each script handles one feature. An element made at runtime is cloned from a `<template>` in the component, so the scoped styles reach it.

## Style sheets

Style sheets use only features that are Baseline widely available, so every current browser of the last 30 months renders them. `plugin/use-baseline` in `.stylelintrc.json` reads that from the `web-features` data inside `stylelint-plugin-use-baseline`, so updating that package moves the line forward. Its exceptions are `@custom-media`, which the build compiles away, `:fullscreen`, because the game hides its fullscreen button where the browser cannot go fullscreen, and `::selection`, `overscroll-behavior`, `scrollbar-width` and `user-select: none`, which a browser without them ignores and keeps its default. `user-select` also carries `-webkit-user-select` for Safari.

A global style sheet in `src/styles` holds one concern. A global rule that would override a rule in another sheet belongs in that sheet instead.

A global class never sets a property that a component sets on the same element. `scopedStyleStrategy: 'where'` gives a global class and a scoped class the same weight, so the CSS order would pick the winner, and that order changes when scripts or components change. So `.tooltip` leaves `position` to the element that carries it.

A color or another value that changes with the theme, such as the icon the theme toggle shows, is a token with its light value on `.store[data-theme="light"]` and its dark value on `.store[data-theme="dark"]` in `theme.css`. A token that is the same in both themes sits on `.store`. Components use the token and do not add a dark theme rule.

Name a token by its role or by the color it holds, as in `--background`, `--text-soft`, or `--pine-ink`. Do not prefix tokens with the project name. Delete a token nothing reads.

Style elements with classes or element selectors. Do not style an id selector. A document wide pseudo-element such as `::selection` may stand alone. Structural pseudo-classes such as `:last-child` count as a selector anchor.

Use CSS custom properties for colors and fonts. A hex color lives only in a style sheet, except in the drawing modules of `src/assets/game`, which the book routine writes with the colors of each drawing. Every custom property in use is declared.

Space elements with `gap` on their flex or grid container, never with margins. Where the space changes between siblings, group them in a wrapper with its own `gap`. The only margins allowed are `margin-inline: auto` to center a block and the zero margin in `reset.css`. An optical nudge uses `translate` or padding, and an overlap uses relative positioning.

Gaps and paddings take their size from the spacing scale in `src/styles/tokens.css`, from `--space-2` to `--space-80`, where the number is the size in pixels. A custom property that holds a gap or a padding, named with `-gap` or `-pad`, does too. A length inside `calc()`, `max()`, `min()`, or `clamp()` measures geometry and stays as written. An offset that is not a space between things, such as the room the discount seal takes, gets a named custom property.

Corner radii take a token from `--radius-2` to `--radius-32`, where the number is the size in pixels, or `--radius-pill` for the round ends of a pill. A circle stays `50%`. A custom property named with `-radius` takes a token too, and so does the fallback of a `var()` that reads one. An inner radius that follows a frame is geometry, written with `calc()` from the outer radius and the padding of the frame.

Durations and delays of transitions and animations take a token from `--duration-150` to `--duration-1200`, where the number is the time in milliseconds. A delay inside `calc()` that staggers items stays as written. Decorative motion that does not answer the visitor, such as the float of the cards and the fall of the confetti, keeps its time in a named custom property of its component, as the snowfall does with `--duration` and `--delay`.

Font sizes take a token from `--font-size-11` to `--font-size-56`, where the number is the size in pixels. A custom property named with `-font-size` does too. A size inside `clamp()` or `max()` follows the screen and stays as written. Text that follows the size of its box, such as the discount seal, sits in a size container and uses `cqw`.

Layers take a token named after what they lift, such as `--layer-header` or `--layer-tooltip`, so a `z-index` says what sits above what. `--layer-raised` lifts an element over its siblings. Two layers that share a number still get two tokens. A custom property named with `-layer` takes a token too, and a `z-index` of `0` stays as written.

Letter spacing takes a token from `--letter-spacing-tighter` to `--letter-spacing-widest`. The tokens are in `em`, so the spacing follows the font size.

Line heights take a unitless token from `--line-height-solid`, which is 1, to `--line-height-loose`, which is 1.625. A custom property named with `-line-height` does too. A line height that matches the height of a bar, such as `var(--toolbar-height)`, stays as written.

Use `rem` for lengths, including borders. Do not use `px`. Use `em` only for `letter-spacing` and its tokens, where the spacing follows the font size.

Name breakpoints with `@custom-media` in `breakpoints.css` and use those names in `@media`. Do not write a raw width in a media query. Pair a breakpoint that starts at a width with one that ends there, so two queries split the widths into bands that never overlap.

Define `@keyframes` for every animation name. Choose animation behavior by interaction. When the styles animate or transition, the motion sits inside `prefers-reduced-motion: no-preference`, and any gentler version sits inside `prefers-reduced-motion: reduce`.

Hover motion comes from the shared classes in `animations.css`, and a component does not write its own. A card, any surface that groups content, carries `hover-lift`, so on hover it rises 0.375rem and gains a soft shadow over 0.25s. The card sets its resting shadow in `--card-shadow` and leaves `box-shadow` to `hover-lift`.

A photo, drawing, cover, or video inside a card carries `hover-zoom` and scales to 1.04 inside a frame that clips it while the card is hovered. A slide that thumbnails switch, such as the book viewer of the offer, stays still, so a pointer on a thumbnail moves only that thumbnail. An icon that marks a card or a row carries `hover-tilt` and tilts while the `hover-group` around it is hovered. A surface inside a card moves with its card and does not lift on its own.

Buttons, links, tabs, and thumbnails are controls, not cards. They keep their own hover color and the press spring. The motion runs only where `hover: hover` matches. With reduced motion nothing moves, and a hovered card only gains its shadow.

Do not use Astro `:global` escapes. A component that follows the state of an element outside it reads an inherited custom property that the state sets, as the pages of the preview gallery read `--color-page-opacity` from its mode and the shine of the buy button reads `--reveal-play-state` from `[data-visible]`. A parent that needs another look of a component gives it a prop.

CSS, including a `<style>` block, keeps one blank line between sibling rules and at-rules. The first rule in a block has none before it. Two blank lines in a row are not allowed.

Do not use `!important` outside the reset, and do not use a named color.

Rules in a style sheet or `<style>` block are alphabetical by selector, and numbers in a selector sort by value, so `:nth-child(2)` comes before `:nth-child(10)`. A media query goes inside the rule it changes, never at the top level, so a rule and its breakpoints sit together and the build flattens them with `postcss-nesting`. The media queries inside a rule come after its nested rules and are alphabetical too. Pseudo-classes chained on one selector are alphabetical, so write `:hover:not(:active)` and not `:not(:active):hover`.

Every class a component styles is named after its file in kebab case, alone or as a prefix: `Footer.astro` styles `footer` and `footer-*`, and `BuyButton.astro` styles `buy-button` and `buy-button-*`. The shared style sheets in `src/styles` keep their own class names. `@keyframes` come after the rules, alphabetical by name.

A declaration never overrides another declaration for the same element. The browser devtools strike out an overridden style, and the struck lines hide which rule is in charge. Write each condition so only one rule can match. Split a value by breakpoint into bands such as `--phone-screen` and `--tablet-screen` instead of a base value and a wider override.

Put a state on both sides, with `:not(...)` on one rule and the attribute or pseudo-class on the other, or with two different attribute values. Pair a hover rule with `:not(:hover)`, and give `:hover` a `(hover: none)` fallback, because a tap leaves touch screens in the hover state. Pair `prefers-reduced-motion: no-preference` with `reduce`.

Cards placed side by side line up at the top and at the bottom. When one side holds a single card and the other a stack, the stack as a whole matches it. Let the shorter card stretch and center its content instead of leaving a gap. A decorative card that floats out of line on purpose sits inside an `aria-hidden` element.

Custom properties in a style rule are alphabetical by name. Other properties in the same rule are alphabetical only while that order leaves the computed style the same. A shorthand stays before the longhand that follows it, and a repeated property keeps its place.

## Files

Name files and folders in English, except the Portuguese route files in `src/pages`. Components in `src/components`, `src/layouts`, and `src/sections` are PascalCase. Every other file is kebab-case.

Tracked text files use LF and end with a newline. Files stay under 1000 lines, and an Astro component stays at 400 lines or fewer, split into smaller components past that.

An SVG in `public` holds one `svg` root and no comment.

Pick the image format by what the image is:

- SVG for icons, the logo and the favicon, since they are drawn shapes that stay sharp at any size. Icons are Astro components, not files.
- WebP for page art and thumbnails, made by the Astro `Image` component or `getImage` at the size the page shows them.
- JPEG for photos kept as sources in `src/assets`, which Astro serves as WebP, and for `public/share-image.jpg`, since some apps that build link previews do not read WebP.
- PNG only where every pixel color must stay exact, such as the region maps of the game, which a lossy format would blur into wrong regions.

## Sorting

Sort JSON keys, enum members, `type` fields, type aliases, constant string and path lists in `scripts`, `source`, and `src`, `.gitignore` entries, and the lists between sort markers in Markdown files. `package-lock.json` is generated and is not sorted by hand.

Oxfmt sorts imports.

## Tests

Use `test`, not `it`, for a test case. Vitest files end in `.test.ts`. A Vitest file tests one module and mirrors its path, so `tests/checks/css-rules.test.ts` tests `source/checks/css-rules.ts`. Vitest fails when coverage of `source` is under 90%. An enum that only lists its members needs no test of its own.

Browser tests end in `.spec.ts`, one file per feature, named after the script in `src/scripts` it exercises where there is one, as in `tests/browser/faq.spec.ts`. They use `getByRole`, `getByLabel`, and `getByText`. Drive the page with clicks, keys, dragging, and hover. Do not force a pointer action or dispatch a synthetic event.

A test may read `getAnimations()`, `getComputedStyle()`, `scrollWidth`, `clientWidth`, or `getBoundingClientRect()` to check motion or layout. It may not use that read to click, dispatch an event, or change state.

## Verification

Run `npm run check` before handing off a change. When the page changes, also run `npm run build` and `npm run test:browser`, and update the screenshots only for an intended visual change. For a reported UI regression, add a browser test that reproduces the behavior.

After changing visible layout or interaction, inspect the affected page in a browser at the relevant viewport and theme. Check both themes when the changed styles are shared. Review the browser console and the final diff. If a browser check cannot run, report the blocker and do not claim visual verification.

## Dependencies and commits

Pin every direct dependency to an exact version in `package.json`. A range such as `^1.2.3` fails the check. Commit `package-lock.json`.

A pull request that changes the interface shows it in its description with screenshots or a video, before and after, on the phone and on the desktop. A video or a GIF shows motion, a tap, or a flow across screens. The pull request template asks for them.

Pull requests are squash merged, and the squash commit takes the pull request title. So the title follows Conventional Commits with one of these types. Commits inside a branch can say anything.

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
