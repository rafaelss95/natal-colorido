# Architecture

The site is an Astro app that builds static pages, served by Cloudflare Workers as [Deploy](deploy.md) explains. The Node version lives in `.node-version`. The book that the site sells is built in the same repository, as [Artwork](artwork.md) explains.

## Folders

- `book` holds the book sources and the routines that draw the scenes and build the PDFs
- `public` holds the files served as they are, such as the game preview video, the free sheet, and the security headers
- `scripts` holds the commands behind `pnpm run` that the toolkit does not cover, such as the check of the checkout price and the video recording
- `source` holds the TypeScript that the site, the book, and the tests share, such as the visitor copy, the book facts, and the worker. `source/errors` holds one error class for each failure, and `source/props` holds the enums that name the choices of the components
- `src/assets` holds the photos, with the address of the site in a corner of each photo of children, the pages, the samples, the video poster, and the game drawings
- `src/components` holds the pieces that more than one page or section uses
- `src/layouts` holds the page shells
- `src/middleware.ts` gives the scripts of each page a low priority at build time, so on a slow phone the pictures and the fonts of the first screen come before them
- `src/pages` holds the routes, named in Portuguese
- `src/scripts` holds the browser scripts
- `src/sections` holds the sections of the shop page. A part that only one section uses lives in a folder named after that section, such as `src/sections/hero`
- `src/styles` holds the global styles
- `tests` holds the Vitest tests, `tests/browser` holds the Playwright tests, and `tests/screenshots` holds the pictures that `toolkit screenshots` compares

## Layouts

Both pages build on `BaseLayout.astro`, which holds the document head, the fonts, the theme script, the `.shop` shell, and the scripts every page needs: the cookie consent, which starts the session replay on the pages of `ShopLayout.astro`, the game shortcut, the press spring, the theme, and the tooltip backdrop.

- `GameLayout.astro` adds the game script and wraps the game screens in the main landmark. The game shows the shared footer at the end of the drawing list
- `ShopLayout.astro` adds the navigation, the buy bar, the exit offer, and the scripts of the shop page: reveal, before everything else, then lazy images, mobile menu, and navigation

## Fonts

`src/styles/fonts.css` declares each font twice: first the full file, then a cut one with only the characters and the weights that the site uses. The later rule wins, so a browser downloads the full file only for a character that the cut one does not have. A new character still shows in the right font, in a heavier page, and `tests/browser/fonts.spec.ts` reports it.

`pnpm run make:fonts` cuts the files of `src/assets/fonts` out of the Fontsource packages. It takes the characters from the `unicode-range` of each cut file, and the weights and optical sizes from `source/font-axes.json`.

## Shared components

- `Button.astro` for every button, and for a link that looks like one, in a tone for each role. It takes the icon component in its `icon` prop, picks the icon size, and ends the icon on the line where the text sits
- `BuyButton.astro` for the checkout button
- `CloseButton.astro` for the close button of a dialog, an `IconButton` with the close look
- `DashedCardButton.astro` for the dashed card at the end of the drawing list that offers the drawings of the other level
- `Dialog.astro` for the dialog shell
- `DrawingCard.astro` for a drawing with its caption, on the shop and in the game
- `EbookCover.astro` for the cover drawn on the hero. The offer gallery shows the real cover, captured from the book with its other pages
- `FooterLink.astro` for a link or a button in the footer, dashed for the links that only a build outside production shows
- `HoverIcon.astro` for the icon beside a text in a list or a link, which tilts while its row is hovered. The parent sets its color in `--hover-icon-color`
- `IconButton.astro` for a button or a link that shows only an icon, with a tooltip that names it. Its variant picks the look, and the plain ones, which the game toolbar uses, take their size from `--toolbar-button-height` and `--toolbar-button-width`. An icon in its `toggled` slot replaces the first one while the button carries `data-toggled`, as the pause of the video does
- `LoopVideo.astro` for a silent video that loops while it is on screen, with its pause button and captions
- `PageScrollIndicator.astro` for the scroll indicator of touch screens
- `PaperCard.astro` for the paper surface under a drawing and under the book viewer, full bleed in both, so the drawing and the book reach the top and the sides of the card
- `PreviewModeSwitch.astro` for the switch between line art and colored pages, above the drawings and in the zoom of each one. Every copy of it changes the same mode
- `PrintedPhoto.astro` for a photo printed on white paper, with a slot for what is written under it
- `SegmentedControl.astro` for a choice between modes, tabs, or filters
- `Footer.astro` and `Header.astro` for the footer and the header of both pages, with `ShopNavigation.astro` for the shop links, theme toggle, buy button and phone menu inside the header, and `MobileBar.astro` for the buy bar on phones
- `SkipLink.astro` for the link that jumps to the main content of both pages
- `SwatchButton.astro` for a color of the game, painted from `--swatch-color`. Its variant picks the eraser, a color to paint freely, or a numbered color, which carries its number
- `SpeechBubble.astro` for what a character says, with the tail that comes out of the mouth. The parent places the tail in `--speech-mouth-top`, `--speech-tail-height`, and `--speech-tail-length`
- `TextLink.astro` for an underlined link in a text, with an optional icon
- `ThumbButton.astro` for a page of the book viewer that the offer shows, pressed while its page is the one on show

## Hero parts

`Hero.astro` holds the title and the copy. The rest lives in `src/sections/hero`:

- `CrayonDoodle.astro` for the crayon arrow, sparkles, and star, drawn with the grain of `CrayonGrain.astro`
- `DeviceFrame.astro` for the tablet frame around the game still, in the `--device-frame` color of each theme
- `HeroBuy.astro` for the price, the buttons, and the payment line
- `HeroPrice.astro` for the price, the price per page, and the note under them
- `NightStars.astro` for the stars of the dark theme
- `PhonePicture.astro` for the book and the game in the phone copy. They load first on a phone, and a wider screen, which shows the showcase variant, does not download them
- `ProductPair.astro` for the book and the game side by side with a plus between them. The compact variant sits in the phone copy, and the showcase variant fills the hero art from the tablet up, with the captions that line up with the buttons
- `Snowfall.astro` for the snow falling behind the hero

## Game preview parts

`GamePreview.astro` holds the title and the video. `src/sections/game-preview/StickyNote.astro` draws one sticky note, held by a clothespin, with a point of the game, in the color that `NoteColor` names.

## Final call to action parts

`FinalCallToAction.astro` holds the dark card, the copy, the price, the buy button, and the printed photo on the fridge. The rest lives in `src/sections/final-call-to-action`:

- `FinalFlow.astro` for the steps from buying to painting
- `FinalShare.astro` for the WhatsApp and copy link buttons, with the share script
- `FinalStars.astro` for the stars and the glow behind the card

## Game list parts

`GameDrawings.astro` holds the level filter. The rest lives in `src/sections/game-drawings`:

- `GameDrawingsGrid.astro` for the grid of drawings, with the badges, the progress bar, and the button that shows the other level
- `GameDrawingsHeading.astro` for the title and the intro

## Game painting parts

`GamePainting.astro` holds the stage, the card behind the sheet, the mode switch, the drawing title, and the panel. It sets `--game-unready-visibility` until the drawing is ready and `--game-coach-visibility` in fullscreen, so the parts inside hide without reaching into them. The rest lives in `src/sections/game-painting`:

- `GameBackButton.astro` for the button back to the list
- `GameCoach.astro` for the line that says which number to paint, with the swatch it shows
- `GameDone.astro` for the dialog that shows a finished drawing, with its confetti
- `GameMessage.astro` for the title, the text, and the buttons that both game dialogs share
- `GamePalette.astro` for the numbered and free swatches and the eraser
- `GameRestart.astro` for the dialog that confirms a restart
- `GameSheet.astro` for the paint, peek, ink, and number layers of the sheet, and the ripple of a tap
- `GameSwatchTooltip.astro` for the name of the color under the mouse
- `GameToolbar.astro` for the zoom, fullscreen, peek, and restart buttons

## Offer parts

`Offer.astro` holds the heading and the columns. The rest lives in `src/sections/offer`:

- `OfferGallery.astro` for the book pages with their thumbnails, and the gallery script
- `OfferIncluded.astro` for what the book includes, with a tag on the bonus
- `OfferPriceCard.astro` for the price, the countdown, and the buy button

## Scripts

Each script in `src/scripts` handles one feature and is named after it, such as `faq.ts` or `loop-video.ts`. `elements.ts` holds the helpers they share.

`browser-storage.ts` reads and saves what stays in the browser, such as the theme, the cookie choice, and the progress of the game. It returns `null` or `false` when the browser blocks the storage, so nothing else handles that.

`checkout-links.ts` keeps its own two lines for `sessionStorage`: it imports no other script, so Astro writes it inside the page and the buy links are ready without another download. `reveal.ts` imports nothing for the same reason: a visitor who scrolls early, or whose connection drops a file, still sees every section.

`press.ts` gives every button and link a short spring when it is pressed, by mouse, touch, or keyboard. A raised button that already sinks when pressed carries `data-press="own"`, so it keeps only its own press.

`tooltip-backdrop.ts` gives a tooltip its dark version when the surface under it is light, such as the drawing, so it never fades into the page. Every tooltip opens below its control, centered on it. One near the right edge of the screen, a dialog, or the video ends where its control ends instead.

`shortcuts.ts` runs an action when a word is typed on the page, such as `jogo` for the game and `oferta` for the exit offer.

The mobile menu is a native popover, so the browser handles closing it with Escape or a tap outside. Its top and the backdrop follow the header height. A resize observer records that height when the script runs and whenever the header changes, so a menu that is already open moves with it.

### Game

The game scripts split by concern.

- `game-canvas.ts` paints regions
- `game-celebration.ts` opens the dialog of a finished drawing
- `game-coach.ts` writes the hint and the short messages above the drawing
- `game-colors.ts` reads the color of a number or a swatch
- `game-drawings.ts` runs the drawing list
- `game-effects.ts` holds the confetti and the ripple
- `game-fullscreen.ts` runs the fullscreen button
- `game-labels.ts` places the numbers over the drawing
- `game-painting-state.ts` holds the open drawing, the mode, and the selected color
- `game-painting.ts` opens a drawing and answers each tap
- `game-progress.ts` saves what was painted and its small picture
- `game-regions.ts` answers which parts are open, done, or near a tap
- `game-sheet.ts` draws the painted sheet and the colored version under it
- `game-storage.ts` saves progress
- `game-swatch-tooltip.ts` names the color under the mouse
- `game-swatches.ts` fills the palettes
- `game-view.ts` handles zoom and gestures

The drawing always sits in a card with the toolbar attached to it. `game-view.ts` places the card from the fitted size of the drawing. The rest follows the screen.

- On a phone on its side the page hides its header, and the card holds the colors on the left and the toolbar on the right of a full-height drawing
- On phones and in portrait the toolbar is the top row of the card, and the colors get the whole bar at the bottom
- On wide screens in landscape the toolbar is the top row of the card, and the colors sit at its side

Beside the drawing, each palette takes as many columns as its own colors need. In the bar at the bottom, a palette scrolls sideways.

`src/assets/game-files.ts` finds the drawing files with `import.meta.glob`, so the page links each file and fetches it only when the drawing opens. `src/assets/game-data.ts` imports the data module of a drawing the same way.

## Global styles

`src/styles` holds one concern per file.

- `animations.css` holds the shared reveal, fade, and hover animations
- `breakpoints.css` names the breakpoints, `--touch-screen` for a screen driven by touch, and the layouts of the drawing screen: `--card-layout` for wide screens in landscape, `--side-layout` for a phone on its side, and `--stacked-layout` for every other screen. `--rail-layout` covers `--card-layout` and `--side-layout`, and `--top-toolbar-layout` covers all but a phone on its side. The override check knows these layouts never overlap
- `layout.css` holds the container, the section spacing, and `.page-scroller`, the scrolling area of both pages, whose scrollbar stops above the footer
- `media.css` sizes page art
- `plain-elements.css` takes the browser look out of the elements that carry its classes: `control` for a link or a button, `heading` for a title, `plain-list` for a list without markers, and `vector` for an SVG
- `price-phase.css` hides the texts of the price phases that are not on
- `reset.css` sets the defaults of the page
- `speech-tail.css` draws the tail of a speech bubble, for `SpeechBubble.astro` and for the labels of the section headings
- `theme.css` holds the light and dark colors and the theme icon each theme shows
- `tokens.css` holds the design tokens
- `tooltip.css` draws the tooltip of a control
- `visually-hidden.css` hides a text from the eye and keeps it for screen readers: always, on phones, or on a phone on its side

The build writes the styles into each page, so the first paint waits for one file and not for five. Astro adds the hash of each style block to the content security policy.

`main.css` only imports these files, in alphabetical order, except `breakpoints.css`, which `astro.config.ts` gives to every style sheet. That order is safe because the files do not compete. Each one styles its own selectors, and the classes of `plain-elements.css` sit inside `:where`, so any other class outweighs them.

A touch screen draws its own scroll indicator over the page and ignores the margin of the scrollbar track, in Chrome on an iPhone as well. So on `--touch-screen` the scroller hides that indicator, and `PageScrollIndicator.astro` draws a thin one that fades in while the page scrolls and ends above the footer.
