# Artwork

The repository is private and holds the whole book: the drawing sources, the routine that draws the scenes, and the routine that builds the PDFs, the game files, and the site images. Nobody outside the project can open it, so the full quality art may live here.

## Sources

- `book/originals` holds the hand-made characters, the character sheet poses, and the base pages that the enriched pages build on
- `book/art` holds every page of the book as line art and as a colored version, in SVG. The drawing routine writes the scenes here, and the hand-made pages sit next to them. The book takes the paint by number poster from `src/assets/videos`, so the picture exists once
- `book/drawing` draws the scenes, the bonus pages, and the enriched pages, and keeps the character sprites in `book/out/sprites`
- `book/build` reads `book/art` and writes everything else to `book/out`, which Git ignores

## Commands

- `npm run book` runs the drawing step, the build step, and the gift kit step in order
- `npm run book:draw` redraws the scenes into `book/art`. It takes about a minute when the sprites have to be built, and under a second after that
- `npm run book:build` writes the two PDFs, the game files, and the site images to `book/out` in about a minute
- `npm run book:gift` writes the gift kit to `book/out` in a few seconds: `kit-de-presente.pdf` and the card alone as `kit-de-presente-cartao.png`
- `npm run book:compare <folder>` compares the art in `book/art` with another folder pixel by pixel
- `npm run book:sprites` rebuilds the character sprites

The drawing step needs `rsvg-convert`, and the build step needs Playwright's Chromium and the DejaVu Sans font for the sample mark.

## Gift kit

The gift kit is the extra sold next to the book at the checkout. Its A4 PDF has six pages: a page on how to print, cut, and give the pieces, the card that tells the child about the book, two pages of tags, and two pages of cards to paint. Every piece sits inside the print margins and has a light dashed line to cut along. The tags and the card are in color, and the cards to paint are black line art on white with hollow letters.

The kit draws only the existing art, so the characters match the book. The card, the tags, and the top of the first page take the colored character poses from the sprites in `book/out/sprites`, which the drawing step builds from `book/originals/sheet`. The kit step builds a missing sprite itself, which needs `rsvg-convert`. The second page of tags takes the round portraits of the cast page from the colored pages in `book/art`, and the cards to paint take the line poses straight from `book/originals/sheet`. The kit shares the A4 page, the fonts, the logo, the colors, the footer, and the PDF printer with the books, and its own styles live in `book/build/gift-kit.css`. Its texts are the `giftKit` keys in `bookCopy.text`.

The PNG is the same card at 1080 by 1350 pixels, sized to send on WhatsApp.

## What the site ships

The site ships smaller copies from `book/out`.

- `src/assets/pages` holds every page at 400 pixels wide, without a mark, for small decorative cards such as the hero, the final call, and the coloring scene
- `src/assets/samples` holds the sample pages at 640 by 800 pixels, with an AMOSTRA mark across the page, for the samples grid, its zoom, and the offer gallery
- `public/jogo/<code>/pinte-por-numero.pdf` holds the numbered bonus book, which the game page offers for printing
- `src/assets/game` holds, for each game drawing, its palette, regions, and labels as a TypeScript module, the line art at 1080 by 1350 pixels, the region map as an exact color PNG, and a 240 by 300 thumbnail

The region map paints each region with its own color so a tap can find the region under it. The game never shows it.

Each drawing module exports `drawingData`, checked against the `DrawingData` type in `source/drawing-data.ts`. A palette color keeps the hex value of that drawing, since two shades can share a name, and names the color with the `ColorName` enum from `source/color-name.ts`. The enum reads its text from the color keys in `copy.text`, so the book legend, the swatch labels of the game, and the free paints share one name for each color. The game page loads a drawing module only when that drawing opens, and the library counts the colors of each drawing from its module when the site builds.

To publish a change, run `npm run book` and copy `book/out/game`, `book/out/site/pages`, `book/out/site/samples`, and `book/out/pinte-por-numero.pdf` into the folders above. `source/ebook.ts` lists the sample pages and the page count of the book. The full book in `book/out/natal-colorido.pdf` goes to the checkout platform, and `book/out/kit-de-presente.pdf` with `book/out/kit-de-presente-cartao.png` goes there as the gift kit.
