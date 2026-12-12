# Artwork

The repository is private and holds the whole book: the drawing sources, the routine that draws the scenes, and the routine that builds the PDFs, the game files, and the site images. Nobody outside the project can open it, so the full quality art may live here.

## Sources

- `book/originals` holds the hand-made characters, the character sheet poses, and the base pages that the enriched pages build on
- `book/art` holds every page of the book as line art and as a colored version, in SVG. The drawing routine writes the scenes here, and the hand-made pages sit next to them. The book takes the paint by number poster from `src/assets/videos`, so the picture exists once
- `book/drawing` draws the scenes, the bonus pages, and the enriched pages, and keeps the character sprites in `book/out/sprites`
- `book/build` reads `book/art` and writes everything else to `book/out`, which Git ignores

## Commands

- `npm run book` runs the two steps below in order
- `npm run book:draw` redraws the scenes into `book/art`. It takes about a minute when the sprites have to be built, and under a second after that
- `npm run book:build` writes the two PDFs, the game files, and the site images to `book/out` in about a minute
- `npm run book:compare <folder>` compares the art in `book/art` with another folder pixel by pixel
- `npm run book:sprites` rebuilds the character sprites

The drawing step needs `rsvg-convert`, and the build step needs Playwright's Chromium and the DejaVu Sans font for the sample mark.

## What the site ships

The site ships smaller copies from `book/out`.

- `src/assets/pages` holds every page at 400 pixels wide, without a mark, for small decorative cards such as the hero, the final call, and the coloring scene
- `src/assets/samples` holds the sample pages at 640 by 800 pixels, with an AMOSTRA mark across the page, for the samples grid, its zoom, and the offer gallery
- `public/jogo/<code>/pinte-por-numero.pdf` holds the numbered bonus book, which the game page offers for printing
- `src/assets/game` holds, for each game drawing, its regions and labels as JSON, the line art at 1080 by 1350 pixels, the region map as an exact color PNG, and a 240 by 300 thumbnail

The region map paints each region with its own color so a tap can find the region under it. The game never shows it.

To publish a change, run `npm run book` and copy `book/out/game`, `book/out/site/pages`, `book/out/site/samples`, and `book/out/pinte-por-numero.pdf` into the folders above. `book/out/game/color-counts.json` holds the `colorCount` of each drawing in `source/game-library.ts`. `source/ebook.ts` lists the sample pages and the page count of the book. The full book in `book/out/natal-colorido.pdf` goes to the checkout platform.
