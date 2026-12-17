# Artwork

The repository is private and holds the whole book: the drawing sources, the routine that draws the scenes, and the routine that builds the PDFs, the game files, and the site images. Nobody outside the project can open it, so the full quality art may live here.

## Sources

- `book/originals` holds the hand-made characters, in `base-pages` the pages that the enriched pages build on, and in `sheet` the character sheet poses, one folder per character, each file named after what the character does
- `book/art` holds every page of the book as line art and as a colored version, in SVG. The drawing routine writes the scenes here, and the hand-made pages sit next to them. The book takes the paint by number poster from `src/assets/videos`, so the picture exists once
- `book/drawing` draws the scenes, the bonus pages, and the enriched pages, and keeps the character sprites in `book/out/sprites`. An enriched page can hide part of its base page with `hiddenArea`, so a character drawn off model gives way to a pose from the character sheet. It can also repaint areas of the color version with `recolor`, which fills the areas and draws the outlines of the base page on top again, so a prop of a hand-made page takes the colors of the character sheet
- `book/build` reads `book/art` and writes everything else to `book/out`, which Git ignores

## Commands

- `npm run book` runs the drawing step, the build step, and the Correio do Crispim step in order
- `npm run book:draw` redraws the scenes into `book/art`. It takes about a minute when the sprites have to be built, and under a second after that
- `npm run book:build` writes the two PDFs, the game files, and the site images to `book/out` in about a minute
- `npm run book:gift` writes the Correio do Crispim to `book/out` in a few seconds: `correio-do-crispim.pdf` and the gift card alone as `correio-do-crispim-cartao.png`
- `npm run book:portraits` cuts five characters of the story out of their colored scenes in `book/art` along their own outline, trims each to its own width, and writes them side by side to one sprite, `src/assets/characters/cast.webp`, with the place of each in `cast.json`. The section headings of the store show them, so each label starts right after its character. It also cuts the whole penguin, skates included, who answers the store questions. The penguin scene sets a darker ink and leaves out the igloo behind it, so the ice and the igloo do not join its outline
- `npm run book:compare <folder>` compares the art in `book/art` with another folder pixel by pixel
- `npm run book:sprites` rebuilds the character sprites
- `npm run record:video` films the game preview video of the site from the built game: it serves `dist`, opens Mel, o ursinho in fullscreen at 600 by 800 pixels, paints every numbered part on a stepped clock, scales the frames to 720 by 960, and writes `public/videos/game-preview.mp4` and its poster `src/assets/videos/game-preview-poster.jpg`. It then opens the finished drawing again in a second page 480 pixels wide, where the drawing fills the screen and every color fits, paints the page behind it white, and writes it to `src/assets/videos/game-preview-painted.jpg`, which the hero shows beside the cover. Run `npm run build` first, and `npm run book:build` after it, since the book takes the poster

The drawing step needs `rsvg-convert`, and the build step needs Playwright's Chromium and the DejaVu Sans font for the sample mark.

## Correio do Crispim

The Correio do Crispim is the extra sold next to the book at the checkout, made for every family with kids at Christmas. Its A4 PDF has twelve pages: a cover, a page on what comes in it and how to print, cut, and use the pieces, a letter the child writes to Crispim, the reply from Crispim that a parent completes, the Lista dos Bonzinhos certificate, two pages of tags for the presents of the family, four pages of cards to paint, and last, for anyone who gives the book as a present, the card that tells the child about the book.

Every piece sits inside the print margins, and the pieces to cut have a light dashed line to cut along. The reply, the certificate, the tags, and the gift card are in color. The letter and the cards to paint are black line art on white with hollow letters, so they print well in black and white.

The certificate has a candy cane frame, a seal, and the printed signature of Crispim, so it reads apart from the artist certificate of the book.

The kit draws only the existing art, so the characters match the book. It never draws a new pose or mirrors one, and it leaves out the pose that only the workshop page of the book uses.

The reply, the certificate, the gift card, the tags, and the top of the first page take the colored character poses from the sprites in `book/out/sprites`, which the drawing step builds from `book/originals/sheet`. The kit step builds a missing sprite itself, which needs `rsvg-convert`.

The second page of tags takes the round portraits of the cast page from the colored pages in `book/art`, and the letter takes a line pose straight from `book/originals/sheet`. The cards to paint come in the two levels of the book, eight of each, and carry the level stars of the book in a corner: one star for Simples and two for Detalhados.

A simple card shows one character, as a line pose of the three main characters from `book/originals/sheet` or as a friend cropped from a line art page in `book/art`. A detailed card shows a scene cropped from a detailed line art page, with the props and the background around the character.

Each crop goes through `book/build/page-crop.ts` with its own box, which holds whole objects and cuts none in half at its edges, and each detailed crop was checked at the printed card size so its smallest areas still have room to paint. No character is on more than three cards, and the two cards of a column on a page never share a character.

The intro page explains the two levels with the same stars. The cover follows the covers of the two books, with the green background, the stars, and three cards under the title, and its cards are the letter, the certificate, and the reply themselves, scaled down, so the cover always shows the real pages.

`book/build/crispim-mail-cover.ts` renames the identifiers inside those copies, so the seal of the certificate keeps a unique identifier. The kit shares the A4 page, the fonts, the logo, the colors, the footer, and the PDF printer with the books, and its own styles live in `book/build/crispim-mail.css`. Its texts are the `crispimMail` keys in `bookCopy.text`.

The PNG is the same gift card at 1080 by 1350 pixels, sized to send on WhatsApp.

## What the site ships

The site ships smaller copies from `book/out`.

- `src/assets/pages` holds every page at 400 pixels wide, without a mark, for small decorative cards such as the hero, the final call, and the coloring scene
- `src/assets/samples` holds the sample pages at 640 by 800 pixels, with an AMOSTRA mark across the page, for the samples grid, its zoom, and the offer gallery
- `public/jogo/<code>/pinte-por-numero.pdf` holds the numbered bonus book, which the game page offers for printing
- `src/assets/game` holds a folder for each game drawing, named after it, with `data.ts` for its palette, regions, and labels, `ink.webp` for the line art at 1080 by 1350 pixels, `map.png` for the region map as an exact color PNG, and `thumb.webp` for a 240 by 300 thumbnail

The region map paints each region with its own color so a tap can find the region under it. The game never shows it.

Each drawing module exports `drawingData`, checked against the `DrawingData` type in `source/drawing-data.ts`. A palette color keeps the hex value of that drawing, since two shades can share a name, and names the color with the `ColorName` enum from `source/color-name.ts`.

The enum reads its text from the color keys in `copy.text`, so the book legend, the swatch labels of the game, and the free paints share one name for each color. The game page loads a drawing module only when that drawing opens, and the library counts the colors of each drawing from its module when the site builds.

To publish a change, run `npm run book`. The build step copies `book/out/game`, `book/out/site/pages`, `book/out/site/samples`, and `book/out/pinte-por-numero.pdf` into the folders above by itself. `source/ebook.ts` lists the sample pages and the page count of the book.

The full book in `book/out/natal-colorido.pdf` goes to the checkout platform, and `book/out/correio-do-crispim.pdf` with `book/out/correio-do-crispim-cartao.png` goes there as the order bump.

## Keeping generated files current

Generated files are never edited by hand. `source/generated-files.ts` lists the command and the files of each output: `npm run book:draw` makes `book/art`, `npm run book:build` makes the book, the numbered book, and the game and site images, `npm run book:portraits` makes the character portraits, `npm run record:video` makes the video and its poster, and `npm run book:gift` makes the Correio do Crispim.

`npm run generated` makes again every output that reads a file changed since `origin/main`, and nothing else. It compares a fingerprint of the inputs and the files of each output at `origin/main` with the working tree, runs the commands in the order drawings, portraits, book, video, gift card, and runs one again when a later command changed its inputs, such as a new video poster for the book. It then lists the generated files that changed.

CI runs `npm run check:generated` in its own job, which does the same and fails when a generated file comes out different from the committed one. A change that leaves every output the same passes without anything to commit. On a pull request the job compares with `main`, and on a push with the commit before it.

The committed files are the ones CI makes. Chromium antialiases text a little differently on each machine, as the screenshots of the browser tests show, so the site samples, the gift card, the video, its poster and the painted drawing, and the book page with a picture of the game come out different elsewhere, while the drawings, the game, and the Correio do Crispim PDF match. When the job fails, run the Update generated files workflow on the branch in GitHub Actions. It runs `npm run generated`, commits the files, updates the screenshots, which show the samples and the poster, and commits them. When the digests in `book/delivered-files.json` change, the run also attaches the PDFs and the card as `delivered-files`, to download from the page of the run and upload to the checkout platform. The workflow pushes with the `GENERATED_FILES_TOKEN` secret, a fine-grained token of the repository owner that can write the contents of this repository, so its commit starts CI like any push of the owner. Without the secret it pushes with the token of the workflow, and GitHub holds CI on that commit until someone approves it. `npm run generated` on another machine is for looking at a change before the workflow runs.

The two PDFs and the card in `book/out` go to the checkout platform and stay out of Git, so `book/delivered-files.json` keeps their digests. `npm run book:build` and `npm run book:gift` write it, so it changes only when one of those files changes, which also means the new file has to go to the checkout platform. CI fails when the job makes one of them differently from the saved digest.

`.gitattributes` marks every tracked generated file, `book/delivered-files.json`, and the screenshots of the browser tests with `linguist-generated`, so GitHub folds them in a diff, and with `-merge`, so Git never mixes two versions of one. A conflict on them is solved by running the command again. The check also fails when a generated file is missing from `.gitattributes`.

The inputs of the book, the gift card and the video are the files their builds import, plus the art, styles and images they read by path. The video starts from the painting section, the game script and the base layout, since it films the game in full screen, so the header, the footer and the cookie notice are not inputs. From `source/copy.ts`, each output counts only the texts and functions its files use, so editing store copy never makes the book or the video again.

The checkout link lives alone in `source/checkout-link.ts` and is never an input, so a new checkout link does not ask for a new video or a new book. The drawing step reads `book/drawing` and `book/originals`. The book and the Correio do Crispim read `book/art`, `book/build`, `book/originals`, the copy, the drawing list, and the video poster, and the Correio also reads the sprite code.

The video reads the record script, every file the game page imports, followed through layouts, components, scripts, and `source`, the global styles, and the files of Mel, o ursinho. `source/import-graph.ts` follows those imports, so a change that only the store uses does not ask for a new video. Tests and checks are never inputs.

The build step writes images that come out the same for the same inputs, and the printer gives every PDF a fixed date. The video recording pauses the page clock and moves it only between frames, starts filming on a whole second, seeds the random numbers of the confetti, hides the tap flash, waits after each tap until Chromium releases the pressed state, which it keeps for a moment of real time, films at twice the pixel density, since Chromium antialiases a fractional density a little differently on each run, and keeps a frame only once two screenshots in a row match. The encoder runs on one thread, since x264 splits the work by thread and the number of threads follows the number of processors, which changes from one CI machine to another. So running a generator with unchanged inputs leaves the repository unchanged on the same machine. On another processor, Chromium still draws blurs, shadows, and confetti a few shades apart, so after each command `npm run generated` compares every image and the video with the committed file, frame by frame, at 360 × 480. When no frame has more than 0.1% of its pixels off by more than 32 shades in a channel, the committed file stays. The book shows the video poster, so `npm run generated` runs the book again after a new video.
