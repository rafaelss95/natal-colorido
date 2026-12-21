# Testing

## Checks

`pnpm run check` runs the unit tests and then `toolkit check`, which runs the shared checks of the [toolkit](https://github.com/rafaelss95/toolkit#commands): types, lint, styles, format, sorted lists, line endings, source rules, duplicates, dead code, asset usage, and the encrypted files. [The testing doc of the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/testing.md) says what each rule enforces.

`pnpm run test` runs Vitest and fails under 90% coverage of `source`. The enums in `source/props` only name the choices of the components, so coverage leaves them out. The tests of the book routine sit next to their modules in `book/build` and `book/drawing`.

Vitest shuffles the order of files and tests on every run, so a test that leans on another one fails.

[Lint exceptions](lint-exceptions.md) lists the rules the store turns off on top of the toolkit.

## Browser tests

`pnpm run build` and then `pnpm run test:browser` open the built site in Chromium. The first run needs `pnpm exec playwright install chromium webkit`.

The tests run in these projects.

- `desktop` at 1440 by 900
- `iphone` with the iPhone 15 screen, on WebKit, only for the checkout clicks
- `phone` at 390 by 844
- `tablet` at 820 by 1180

The tests click through the theme, the questions, the book, the color mode, the offer, and the exit offer. They also check the console.

`tests/browser/boxes.ts` reads the box of an element and fails with `MissingPartError` when the element has none, so a test never measures a missing part as zero.

### What the page must keep

- `accessibility.spec.ts` runs axe on both themes
- `card-heights.spec.ts` checks at every width from phone to desktop that cards side by side line up. A card is any rounded surface of at least 140 by 100 pixels outside an `aria-hidden` element. A heading beside a card counts as the top of the column it opens
- `contrast.spec.ts` checks on the phone, the tablet, and the desktop, in both themes, that the prices and the labels of the buy buttons stand out from the painted background, because axe does not judge text over a gradient. It scrolls until the fixed bar shows, so the old price and the deadline of the bar are measured too
- `enlarged-text.spec.ts` checks that every text of the store, the privacy page, and the game stays in its box at 320, 360, and 390 wide, also with letters 30% larger. With letters twice as large the open menu and its backdrop follow the header as it grows, and the price still fits the screen
- `family-fit.spec.ts` and `offer-fit.spec.ts` check that the family photo and the whole book offer fit each screen in `laptop-screens.ts`
- `hero-pair.spec.ts` checks at 1024, 1280, and 1440 wide that the captions under the cover and the game stay on one line, inside the screen, and level with the hero buttons
- `night-stars.spec.ts` checks from phone to desktop that no star of the dark hero touches its text or buttons
- `section-lights.spec.ts` checks that the lights of each section hang inside the box that cuts them, because an iPhone cut that box from top to bottom too
- `text-with-icon.spec.ts` checks that the drawing of each icon in `TextWithIcon` ends on the line of the text beside it

Other tests check that the price and the buy button show before scrolling and lead to the checkout.

### Checkout clicks

`checkout-click-iphone.spec.ts` covers Safari and `checkout-click-instagram.spec.ts` covers the Instagram browser. Both run alone in the `iphone` project. They check that a tap on the buy link before PostHog starts carries a session, names the iPhone and the Instagram app, sends one beacon, and still opens the checkout.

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
- A reload
- A returning visitor who accepted
- Every buy button with the visit tags
- The price after the offer
- The sample zoom
- The sections seen

## Page checks

`toolkit pages` opens the built home, the privacy page, and the game in Chromium and in the engine of Safari, as [the toolkit](https://github.com/rafaelss95/toolkit#page-checks) describes. The game page and its numbered PDF sit at a secret address, so their settings live in the encrypted `toolkit.secret.json`, and the checks name the game page `jogo`. Each page has a budget of requests and kilobytes for its first load, and loads nothing from another origin.

`toolkit screenshots` compares each section with its picture in `tests/screenshots`. The pictures of the game are encrypted, since they show the game to whoever reads the repository. The Update generated files workflow takes the pictures again on every pull request, so a picture taken on another machine never lands on `main`.

`toolkit live-site` opens the published pages of `liveSite` after each merge and once an hour. `pnpm run check:checkout-price` checks that the checkout charges the price the site shows, through `source/checkout-price.ts`.

## Continuous integration

The workflows in `.github/workflows` are copies of the templates of the toolkit, as [its README](https://github.com/rafaelss95/toolkit#automatic-merge) explains. The store sets these inputs on top of them.

- `ci.yml` makes the generated files again, checks the site, runs the Playwright projects above, installs `ffmpeg` and `librsvg2-bin` for the book, and passes `GIT_CRYPT_KEY` so the run opens the encrypted files
- `update-branch.yml` installs the same packages, so the update can make the book and the video again

The token of the workflows is the `TOOLKIT_TOKEN` secret, a fine-grained token of the repository owner that can write the contents of this repository and of `natal-colorido-store`, where the delivery lands.
