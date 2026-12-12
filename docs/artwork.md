# Artwork

The original book stays out of this repository. That covers the page artwork in full quality, the drawing and tracing sources, and the PDF that the checkout platform delivers to buyers. The owner keeps them, so anyone who opens the repository or the site cannot rebuild the book.

The site ships only copies made from those originals.

- `src/assets/pages` holds every page at 400 pixels wide, without a mark, for small decorative cards such as the hero, the final call, and the coloring scene
- `src/assets/samples` holds the sample pages at 640 by 800 pixels, with an AMOSTRA mark across the page, for the samples grid, its zoom, and the offer gallery
- `public/free-page.pdf` holds the Rubi page in full quality, since the exit offer gives it away
- `public/jogo/<code>/pinte-por-numero.pdf` holds the numbered bonus book, which the game page offers for printing
- `src/assets/game` holds, for each game drawing, its regions and labels as JSON, the line art at 1080 by 1350 pixels, the region map as an exact color PNG, and a 240 by 300 thumbnail

At these sizes a page cannot be printed cleanly on A4. To change a sample or add a page, make the copies from the originals with the preview script kept next to them, and replace the files in these folders. `source/ebook.ts` lists the sample pages and the page count of the book.
