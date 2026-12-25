# Artwork

The repository holds the whole book: the drawing sources, the routine that draws the scenes, and the routine that builds the PDFs, the game files, and the site images.

## Sources

- `book/originals` holds the hand-made characters, in `base-pages` the pages that the enriched pages build on, and in `sheet` the character sheet poses, one folder per character, each file named after what the character does
- `book/art` holds every page of the book as line art and as a colored version, in SVG. The drawing routine writes the scenes here, and the hand-made pages sit next to them. The book takes the paint by number poster from `src/assets/videos`, so the picture exists once
- `book/drawing` draws the scenes, the bonus pages, and the enriched pages, and keeps the character sprites in `book/out/sprites`
- `book/build` reads `book/art` and writes everything else to `book/out`, which Git ignores

`book/art`, `book/delivered`, and `book/originals` are encrypted, like the game drawings in `src/assets/game`, so they open only after `git-crypt unlock`. [Deploy](deploy.md#secret-files) explains the key.

## Commands

- `pnpm run book` runs the drawing step, the free sheet, the build step, and the Correio do Crispim step in order
- `pnpm run book:draw` redraws the scenes into `book/art`. It takes about a minute when the sprites have to be built, and under a second after that
- `pnpm run book:build` writes the PDFs, the game files, and the site images to `book/out` in about a minute
- `pnpm run book:free-sample` prints the free sheet of Crispim, as [Free sheet](#free-sheet) explains
- `pnpm run book:gift` writes the Correio do Crispim to `book/out` in a few seconds: `correio-do-crispim.pdf` and the gift card alone as `correio-do-crispim-cartao.png`
- `pnpm run book:portraits` cuts the story characters out of their colored scenes, as [Character portraits](#character-portraits) explains
- `pnpm run book:compare <folder>` compares the art in `book/art` with another folder pixel by pixel
- `pnpm run book:sprites` rebuilds the character sprites
- `pnpm run make:share-image` takes the image that a shared link shows, as [Deploy](deploy.md) explains
- `pnpm run make:video` films the game for the site, as [Game video](#game-video) explains

The drawing step needs `rsvg-convert`, and the build step needs Playwright's Chromium and the DejaVu Sans font for the sample mark.

### Enriched pages

An enriched page builds on a base page and can change it in two ways.

- `hiddenArea` hides part of the base page, so a character drawn off model gives way to a pose from the character sheet
- `recolor` fills areas of the color version and draws the outlines of the base page on top again, so a prop of a hand-made page takes the colors of the character sheet

### Character portraits

`pnpm run book:portraits` cuts five characters out of `book/art` along their own outline and trims each to its own width. It writes one picture for each to `src/assets/characters`, named after the character, so a page only loads the ones it reaches. The section headings of the shop show them, so each label starts right after its character.

It also cuts the whole penguin, skates included, who answers the shop questions. The penguin scene sets a darker ink and leaves out the igloo behind it, so the ice and the igloo do not join its outline.

The Crispim with a gift, who offers the free sheet, comes from the sprite of his kneeling pose on the character sheet. A character says a whole sentence in two places only: the penguin answers the questions, and Crispim gives his own drawing. In the section headings the label alone is the bubble, small enough to stay a label.

### Free sheet

`pnpm run book:free-sample` prints `public/crispim.pdf`, the A4 drawing that the shop gives away. It is the page of the book with an invite at its foot: the address of the site and a QR code. Both open the shop, the address with a click in the PDF and the code from the paper.

The sheet has no AMOSTRA over it, since it is a gift to paint. That mark belongs to the previews of the pages that only the book has. `public/_headers` sends the file as a download, so the button that offers it is a plain link.

The last page of the book and of the numbered book has the same invite, and the foot of each of their drawings has the address alone, so a painted page still says where it came from. `book/build/site-invite.ts` writes both.

`source/printed-link.ts` holds the link. It carries `utm_source=folha-gratis` on the sheet and `utm_source=livro` in the books, so the visits and the sales that come from each can be told apart. `source/free-sample.ts` holds the drawing and the path of the sheet.

### Game video

`pnpm run make:video` serves `dist` and films Mel, o ursinho in fullscreen at 600 by 800 pixels. It paints every numbered part on a stepped clock and scales the frames to 720 by 960. It writes these files.

- `public/videos/game-preview-h264.mp4`, the video. The slow encoder settings make it a quarter lighter at the same look, and only its first frame is a whole picture, since the page never seeks inside it
- `src/assets/videos/game-preview-painted.jpg`, the finished drawing that the hero shows beside the cover. It comes from a second page 480 pixels wide, where the drawing fills the screen and every color fits, on a white background
- `src/assets/videos/game-preview-poster.jpg`, the poster of the video

The command builds the site by itself. Run `pnpm run book:build` after it, since the book takes the poster.

## Correio do Crispim

The Correio do Crispim is the extra sold next to the book at the checkout, made for every family with kids at Christmas. Its A4 PDF has these pages, in this order.

1. The cover
2. What comes in it and how to print, cut, and use the pieces
3. A letter the child writes to Crispim
4. The reply from Crispim that a parent completes
5. The Lista dos Bonzinhos certificate
6. Two pages of tags for the presents of the family
7. Pages of cards to paint
8. The card that tells the child about the book, for anyone who gives it as a present

Every piece sits inside the print margins, and the pieces to cut have a light dashed line to cut along. The reply, the certificate, the tags, and the gift card are in color. The letter and the cards to paint are black line art on white with hollow letters, so they print well in black and white.

The certificate has a candy cane frame, a seal, and the printed signature of Crispim, so it reads apart from the artist certificate of the book.

The kit draws only the existing art, so the characters match the book. It never draws a new pose or mirrors one, and it leaves out the pose that only the workshop page of the book uses.

The reply, the certificate, the gift card, the tags, and the top of the first page take the colored character poses from the sprites in `book/out/sprites`, which the drawing step builds from `book/originals/sheet`. The kit step builds a missing sprite itself, which needs `rsvg-convert`.

The second page of tags takes the round portraits of the cast page from the colored pages in `book/art`, and the letter takes a line pose straight from `book/originals/sheet`.

The cards to paint come in the two levels of the book, eight of each, and carry the level stars of the book in a corner: one star for Simples and two for Detalhados.

A simple card shows one character, as a line pose of the three main characters from `book/originals/sheet` or as a friend cropped from a line art page in `book/art`. A detailed card shows a scene cropped from a detailed line art page, with the props and the background around the character.

Each crop goes through `book/build/page-crop.ts` with its own box, which holds whole objects and cuts none in half at its edges, and each detailed crop was checked at the printed card size so its smallest areas still have room to paint.

A character is on a few cards at most, and the cards of a column on a page never share a character.

The intro page explains both levels with the same stars. The cover follows the covers of the books, with the green background, the stars, and cards under the title, and its cards are the letter, the certificate, and the reply themselves, scaled down, so the cover always shows the real pages.

`book/build/crispim-mail-cover.ts` renames the identifiers inside those copies, so the seal of the certificate keeps a unique identifier. The kit shares the A4 page, the fonts, the logo, the colors, the footer, and the PDF printer with the books, and its own styles live in `book/build/crispim-mail.css`. Its texts are the `crispimMail` keys in `bookCopy.text`.

The PNG is the same gift card at 1080 by 1350 pixels, sized to send on WhatsApp.

## What the site ships

The site ships smaller copies from `book/out`.

- `src/assets/pages` holds the pages that the cover drawn on the hero shows, at 400 pixels wide and without a mark
- `src/assets/samples` holds the pages with an AMOSTRA mark across them: the sample drawings at 640 by 800 pixels for the samples grid and its zoom, and the pages of the offer gallery at 768 by 1024 pixels. The cover in the gallery has no mark
- `book/delivered/pinte-por-numero.pdf` holds the numbered bonus book, which `src/pages/jogo/[key]/pinte-por-numero.pdf.ts` publishes under the game address. The book prints that address and a QR code, and no page of the site links to it, so an open game does not give the book away
- `src/assets/game` holds a folder for each game drawing, named after it, with `data.ts` for its palette, regions, and labels, `lines.webp` for the line art at 1080 by 1350 pixels, `map.webp` for the region map, and `thumbnail.webp` for the list, at 400 by 500 pixels. All three are lossless WebP. The line art keeps only a few levels of transparency and the thumbnail a few grays, which look the same as all of them and take a third less

The region map paints each region with its own color so a tap can find the region under it. The game never shows it.

Each drawing module exports `drawingData`, checked against the `DrawingData` type in `source/drawing-data.ts`. A palette color keeps the hex value of that drawing, since two shades can share a name, and names the color with the `ColorName` enum from `source/color-name.ts`.

The enum reads its text from the color keys in `copy.text`, so the book legend, the swatch labels of the game, and the free paints share one name for each color. The game page loads a drawing module only when that drawing opens, and the library counts the colors of each drawing from its module when the site builds.

To publish a change, run `pnpm run book`. The build step copies `book/out/game`, `book/out/pinte-por-numero.pdf`, `book/out/site/pages`, and `book/out/site/samples` into the folders above by itself. `source/ebook.ts` lists the pages that the site shows.

The full book in `book/out/natal-colorido.pdf` and the numbered one go to the checkout platform, and `book/out/correio-do-crispim.pdf` with `book/out/correio-do-crispim-cartao.png` goes there as the order bump.

## Keeping generated files current

Generated files are never edited by hand. `generatedFiles` in `toolkit.config.json` lists the command and the files of each output.

| Command                     | What it makes                                             |
| --------------------------- | --------------------------------------------------------- |
| `pnpm run book:build`       | The book, the numbered book, and the game and site images |
| `pnpm run book:draw`        | `book/art`                                                |
| `pnpm run book:free-sample` | The free sheet                                            |
| `pnpm run book:gift`        | The Correio do Crispim                                    |
| `pnpm run book:portraits`   | The character portraits                                   |
| `pnpm run make:share-image` | The image that a shared link shows                        |
| `pnpm run make:video`       | The video and its poster                                  |

`toolkit generated` makes again every output that reads a file changed since `origin/main`, and nothing else. It works in this order.

1. Compares a fingerprint of the inputs and the files of each output at `origin/main` with the working tree
2. Runs the commands in the order drawings, portraits, free sheet, book, video, gift card, share image
3. Runs one again when a later command changed its inputs, such as a new video poster for the book
4. Lists the generated files that changed

CI runs `toolkit generated --check` in its own job, which does the same and fails when a generated file comes out different from the committed one. A change that leaves every output the same passes without anything to commit. On a pull request the job compares with `main`, and on a push with the commit before it.

The committed files are the ones CI makes. The drawings, the game, and the Correio do Crispim PDF match everywhere. Chromium antialiases text a little differently on each machine, so these come out different elsewhere.

- The book page with a picture of the game
- The gift card
- The share image
- The site samples
- The video with its poster and painted drawing

The Update branch workflow runs on the pull request and commits the files, so nobody starts it by hand. `toolkit generated` on another machine is for looking at a change before the workflow runs. The workflow does this in order.

1. Brings `main` in, runs `toolkit generated`, and commits the files
2. Updates the screenshots, which show the samples and the poster, and commits them
3. Sends the PDFs and the card to the `delivered` folder of the private repository `natal-colorido-store` when the digests in `book/delivered-files.json` change, to download there and upload to the checkout platform

[Testing](testing.md#continuous-integration) explains the token it pushes with.

The PDFs and the card in `book/out` go to the checkout platform and stay out of Git, so `book/delivered-files.json` keeps their digests.

`pnpm run book:build` and `pnpm run book:gift` write it, so it changes only when one of those files changes, which also means the new file has to go to the checkout platform. CI fails when the job makes one of them differently from the saved digest.

`.gitattributes` marks every tracked generated file, `book/delivered-files.json`, and the pictures in `tests/screenshots` with `linguist-generated`, so GitHub folds them in a diff, and with `-merge`, so Git never mixes two versions of one. A conflict on them is solved by running the command again. The check also fails when a generated file is missing from `.gitattributes`.

The inputs of the book, the gift card and the video are the files their builds import, plus the art, styles and images they read by path.

The video starts from the painting section, the game script and the base layout, since it films the game in full screen, so the header, the footer and the cookie notice are not inputs.

From `source/copy.ts`, each output counts only the texts and functions its files use, so editing shop copy never makes the book or the video again.

The checkout link lives alone in `source/checkout-link.ts` and is never an input, so a new checkout link does not ask for a new video or a new book.

The drawing step reads `book/drawing` and `book/originals`. The book and the Correio do Crispim read `book/art`, `book/build`, the copy, the drawing list, and the files of `book/drawing` they import. The book also reads the video poster, and the Correio also reads `book/originals`.

The video reads the record script, every file the game page imports, followed through layouts, components, scripts, and `source`, the global styles, and the files of Mel, o ursinho. The toolkit follows those imports, so a change that only the shop uses does not ask for a new video. Tests and checks are never inputs.

### Same inputs, same files

Running a generator with unchanged inputs leaves the repository unchanged on the same machine. The build step writes images that come out the same for the same inputs, and the printer gives every PDF a fixed date.

The video recording removes every source of chance.

- It films at twice the pixel density, since Chromium antialiases a fractional density a little differently on each run
- It hides the tap flash and waits after each tap until Chromium releases the pressed state, which it keeps for a moment of real time
- It keeps a frame only once two screenshots in a row match
- It pauses the page clock and moves it only between frames, and starts filming on a whole second
- It runs the encoder on one thread, since x264 splits the work by thread and the number of processors changes from one CI machine to another
- It seeds the random numbers of the confetti

On another processor, Chromium still draws blurs, shadows, and confetti a few shades apart. So after each command `toolkit generated` compares every image and the video with the committed file, frame by frame, at 360 × 480. When no frame has more than 0.1% of its pixels off by more than 32 shades in a channel, the committed file stays.

The book shows the video poster, so `toolkit generated` runs the book again after a new video.
