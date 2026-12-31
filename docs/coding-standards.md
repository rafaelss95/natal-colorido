# Coding standards

These rules apply to every change in this repository. They are the rules no tool checks, so a reviewer looks for them by hand. The rules that tools enforce are linked under [Automatic rules](#automatic-rules). [Architecture](architecture.md) says where each part lives.

## Language

Write code, file names, test titles, docs, commits, and logs in American English.

Text shown to visitors lives in `source/copy.ts` and may be Portuguese. Route files in `src/pages` and the URLs they publish are Portuguese too. A dynamic segment such as `[drawing]` is a name in code, so it stays in English, like everything else.

Do not abbreviate names. Write `configuration`, not `config`. The allowed abbreviations are `alt`, `css`, `faq`, `href`, `html`, `id`, `json`, `og`, `src`, and `url`.

Do not use an em dash in prose. Do not use a semicolon in prose. Do not use bold or capitals for emphasis in the middle of a sentence. Use a period or a comma and start a new sentence when you need a break.

## Visitor copy

`source/copy.ts` exports `copy`, and visible text lives in `copy.text` under English keys. A script reads `copy.text` instead of writing literal text.

A text that needs a value is a function exported by `source/copy.ts` that takes the value as a typed parameter, such as `coverLead(drawingCount)`.

A function that takes a count writes it with `countedText` or `countForm` from `source/counted-text.ts`, so the noun and every word that agrees with it take the singular for one, as in `countedText(drawingCount, 'desenho', 'desenhos')`.

A function whose count can be zero returns its own text for zero, such as `if (drawingCount === 0) { return 'Nenhum desenho pintado'; }`, so the empty case reads as a sentence and not as a number.

An icon is an SVG component.

What the copy says, and the words it uses, follow [Product requirements](product.md).

## TypeScript

Use an `enum` for a fixed set of values.

Use `switch` instead of a chain of `if` tests on one value. Sequential `if` tests that exclude each other on the same value use `else if`, after any leading guard that returns, throws, continues, or breaks.

A parameter is `ReadonlyArray<T>` unless the function changes it.

Fuse a chain of array methods into one pass when the intermediate array is thrown away.

Name things in full. A collection is plural. A number ends in `Count` or `Number`. A name is positive. Invert the condition instead of using a negative name. A boolean starts with `can`, `has`, `is`, or `should`. A comparator takes `(one, other)`, including one declared as its own function.

A numeric constant is named for what it measures. A duration names its time unit, such as `IN_MILLISECONDS` or `IN_SECONDS`. A size names its unit, such as `IN_PERCENT`, `IN_PIXELS`, or `IN_REM`. Two concepts that share a value still get two constants.

A function returns `null` for an absent value.

A failure has an error class of its own in `source/errors`, one class to a file, named for what went wrong, so a test expects that failure and no other. A script that runs inside the page cannot reach those classes, so it returns `null` and the Node side throws.

A routine that keeps changing its state, such as a flood fill, a video player, or the pixels of the drawing, is a class that owns that state. A function does not change what it receives.

Read JSON through `source/json-values.ts`, which checks each value before the code trusts its type.

## Markup

Sort the props passed to a component alphabetically.

A script finds an element through its `data-part` with `querySelector`.

A link or a button carries `control`, a title carries `heading`, a list without markers carries `plain-list`, and an `svg` carries `vector`, because no style names an element.

Represent interactive state with data attributes, such as `data-open` or `data-toggled`, not with a class.

A section that the navigation links to uses the navigation label as its eyebrow, through the same copy key, and its `id` is that label written as a lowercase slug without accents or a leading article, so `navigationBook` is `#livro`. The menu item, the section title, and the address always say the same thing.

A disabled control uses `cursor: not-allowed`. A disabled `input`, `select`, or `textarea` explains why through `aria-describedby`.

## Components

A component takes props that name the choice, such as `width={ButtonWidth.FULL}`, and sets its own classes from them.

It maps each enum member to its class by name, as in `const widthClasses = { [ButtonWidth.FULL]: 'buy-button-width-full' } satisfies Record<ButtonWidth, string>`, so a search for the class finds where it is set and a new member fails the type check until it has a class.

A member that keeps the base look maps to `null`, so the page carries no class without a style.

A prop that picks a look is an enum, so two choices can never contradict each other. `variant` picks the whole look, and a prop that picks one part of it takes the name of that part: `shape`, `size`, `tone`, or `width`. A member says how the component looks, such as `LARGE` or `ON_DARK`, and never where it appears.

A boolean prop only turns a state on or off, such as `isOpen`. A parent that needs to place a component wraps it in its own element. The Astro `Image` component is the exception, because it renders a single `img`.

A primary button comes after the secondary one: on the right when they sit side by side, and below when they stack on a phone. The markup keeps that order and the style sheet never reverses it, so the order a screen reader and the Tab key follow is the order the eye sees.

Repeated UI has one component, and a page or section uses it instead of styling its own copy.

- A button or a link that shows only an icon is an `IconButton`, so it always has a tooltip and the same hover and press as the others
- An icon beside a text is a `TextWithIcon`, so the icon always ends on the line of the text. The drawing of such an icon ends 2 units above the bottom of its 24 unit box
- An image or a drawing that covers its parent carries `fill-parent`
- A button with a look of its own is a component of `src/components` too, such as `SwatchButton` for a color of the game, `ThumbButton` for a page of the book viewer, and `DashedCardButton` for the card that offers more drawings

A component keeps its own rules in its `<style>` block and imports its own behavior from `src/scripts` in a `<script>` block. Each script handles one feature. An element made at runtime is cloned from a `<template>` in the component, so the scoped styles reach it.

## Style sheets

`user-select` carries `-webkit-user-select` beside it for Safari.

A global style sheet in `src/styles` holds one concern. A global rule that would override a rule in another sheet belongs in that sheet instead.

A global class never sets a property that a component sets on the same element. `scopedStyleStrategy: 'where'` gives a global class and a scoped class the same weight, so the CSS order would pick the winner, and that order changes when scripts or components change. So `.tooltip` leaves `position` to the element that carries it.

A color or another value that changes with the theme, such as the icon the theme toggle shows, is a token with its light value on `.shop[data-theme="light"]` and its dark value on `.shop[data-theme="dark"]` in `theme.css`. A token that is the same in both themes sits on `.shop`. Components use the token and do not add a dark theme rule.

Name a color token for its role, as in `--background`, `--pine-ink`, or `--text-soft`. A shade that serves more than one role takes the name of its color, as in `--paint-light-green`. Do not prefix tokens with the project name. Delete a token nothing reads.

Where the space changes between siblings, group them in a wrapper with its own `gap`. An optical nudge uses `translate`, and an overlap uses relative positioning.

A spacing token in `src/styles/tokens.css` is named by its size in pixels, from `--space-2` to `--space-80`. An offset that is not a space between things, such as the room the discount seal takes, gets a named custom property.

A radius token is named by its size in pixels, from `--radius-2` to `--radius-32`, and `--radius-pill` rounds the ends of a pill. The fallback of a `var()` that reads a radius is a radius token, not a length. An inner radius that follows a frame is geometry, written with `calc()` from the outer radius and the padding of the frame.

A duration token is named by its time in milliseconds, from `--duration-150` to `--duration-1200`. Decorative motion that does not answer the visitor, such as the float of the cards and the fall of the confetti, keeps its time in a named custom property of its component, as the snowfall does with `--duration` and `--delay`.

A font size token is named by its size in pixels, from `--font-size-12` to `--font-size-56`. Text that follows the size of its box, such as the discount seal, sits in a size container and uses `cqw`.

Layers take a token named after what they lift, such as `--layer-header` or `--layer-tooltip`, so a `z-index` says what sits above what. `--layer-raised` lifts an element over its siblings. Two layers that share a number still get two tokens.

The letter spacing tokens, from `--letter-spacing-tighter` to `--letter-spacing-widest`, are in `em`, so the spacing follows the font size.

The line height tokens are unitless, from `--line-height-solid`, which is 1, to `--line-height-loose`, which is 1.625.

Define breakpoints with `@custom-media` in `breakpoints.css`. Pair a breakpoint that starts at a width with one that ends there, so two queries split the widths into bands that never overlap.

Choose animation behavior by interaction. When the styles animate or transition, the motion sits inside `prefers-reduced-motion: no-preference`, and any gentler version sits inside `prefers-reduced-motion: reduce`. A change of color and a fade need no guard. An animation that only changes the opacity has a name that starts with `fade-`.

Hover motion comes from the shared classes in `animations.css`, and a component does not write its own.

A card, any surface that groups content, carries `hover-lift`, so on hover it rises 0.375rem and gains a soft shadow over 0.25s. The card sets its resting shadow in `--card-shadow` and leaves `box-shadow` to `hover-lift`.

What rises on hover keeps the room it leaves below it with an invisible `::before`, so a pointer that rests on the bottom edge stays on it. `hover-lift`, `hover-press`, and `hover-raise` bring that `::before`. An element that carries one of them does not write its own and does not hide its overflow, because that would cut the room. The part inside that needs the clip takes it, as the shine of the buy button does.

A note that hangs from a clothespin carries `hover-swing` instead: it sways from the top, so the clothespin stays on the cord.

A photo, drawing, cover, or video inside a card carries `hover-zoom` and scales to 1.04 inside a frame that clips it while the card is hovered.

A slide that thumbnails switch, such as the book viewer of the offer, stays still, so a pointer on a thumbnail moves only that thumbnail.

An icon that marks a card or a row carries `hover-tilt` and tilts while the `hover-group` around it is hovered. A surface inside a card moves with its card and does not lift on its own.

Buttons, links, tabs, and thumbnails are controls, not cards. They keep their own hover color and the press spring.

- A control that rises on hover and sinks when pressed carries `hover-press`. It sets `--hover-rise` when it needs another height, as the bar fixed to the bottom of the phone does to stay in place
- A thumbnail or a color that shows which one is selected carries `hover-raise`, which rises without sinking and leaves the selected one alone
- An arrow inside a button carries `hover-nudge` and moves forward while its `hover-group` is hovered

The motion runs only where `hover: hover` matches. With reduced motion nothing moves, and a hovered card only gains its shadow.

Give `:hover` a `(hover: none)` fallback, because a tap leaves touch screens in the hover state.

A component that follows the state of an element outside it reads an inherited custom property that the state sets, as the shine of the buy button reads `--reveal-play-state` from `[data-visible]`. A parent that needs another look of a component gives it a prop.

Cards placed side by side line up at the top and at the bottom. When one side holds a single card and the other a stack, the stack as a whole matches it. A heading that opens only one of the sides is part of its stack.

Let the shorter card stretch and center its content instead of leaving a gap. A decorative card that floats out of line on purpose sits inside an `aria-hidden` element.

## Files

Name files and folders in English, except the Portuguese route files in `src/pages`.

A style sheet or a doc stays under 1000 lines.

Pick the image format by what the image is:

- SVG for icons, the logo and the favicon, since they are drawn shapes that stay sharp at any size. Icons are Astro components, not files.
- AVIF for the photos, the covers, the cards, and the characters of the shop. `AvifSource` goes inside a `picture`, before the WebP `Image` that a browser without AVIF shows.
- WebP for the book pages of the offer, whose sources already have the size the page shows, so AVIF would only lose detail. The Astro `Image` component or `getImage` makes it at that size.
- Lossless WebP for the files of the game. Its line art and region maps have few colors, so they come out lighter than PNG, and every pixel of a map stays exact, which a lossy format would blur into wrong regions. `pnpm run book:build` makes them, and the page shows them as they are.
- JPEG for photos kept as sources in `src/assets`, which Astro serves as AVIF and WebP, and for `public/share-image.jpg`, since some apps that build link previews do not read WebP.
- PNG only for `public/apple-touch-icon.png`, since an iPhone takes no SVG for the icon of a saved page.

## Tests

Vitest files end in `.test.ts`, and each one tests one module. An enum that only lists its members needs no test of its own.

Browser tests end in `.spec.ts`, one file per feature, named after the script in `src/scripts` it exercises where there is one, as in `tests/browser/faq.spec.ts`. They use `getByLabel`, `getByRole`, and `getByText`, or the `data-part` of an element without a role or a text. Drive the page with clicks, keys, dragging, and hover.

## Verification

Run `pnpm run check` before handing off a change. When the page changes, also run `pnpm run build` and `pnpm run test:browser`. The pull request gets new screenshots from CI, so read the comment that shows each changed section and keep only intended changes. For a reported UI regression, add a browser test that reproduces the behavior.

After changing visible layout or interaction, inspect the affected page in a browser at the relevant viewport and theme. Check both themes when the changed styles are shared. Review the browser console and the final diff. If a browser check cannot run, report the blocker and do not claim visual verification.

## Dependencies and commits

Install with pnpm and commit `pnpm-lock.yaml`.

A pull request that changes the interface shows it in its description with screenshots or a video, before and after, on the phone and on the desktop. A video or a GIF shows motion, a tap, or a flow across screens. The pull request template asks for them.

Pull requests are squash merged, and the squash commit takes the pull request title. Commits inside a branch can say anything.

## Automatic rules

Tools enforce every other rule. The [toolkit](https://github.com/rafaelss95/toolkit) holds them, and these files bring them into the shop.

<!-- sort:automatic-rules -->

- [`.oxlintrc.json`](../.oxlintrc.json) extends the lint of the toolkit, and [lint-exceptions.md](lint-exceptions.md) says why the shop turns a rule off
- [`.stylelintrc.json`](../.stylelintrc.json) extends the style rules of the toolkit for tokens, order, margins, and overrides
- [`docs/testing.md`](testing.md) says how the checks and the tests run
- [`toolkit.config.json`](../toolkit.config.json) tells the toolkit about the copy, the generated files, the delivery, the live site, and the pages

<!-- /sort:automatic-rules -->
