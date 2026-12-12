import { bookPaths } from '#drawing/book-paths.ts';
import { scriptArguments } from '#drawing/kit/command-line.ts';
import { savePage } from '#drawing/kit/save-drawing.ts';
import { bookPages } from '#drawing/pages.ts';
import { ensureSprites, loadSprite } from '#drawing/sprites/sprite-store.ts';

const requestedNames = new Set(scriptArguments());
const pages = bookPages.filter(({ name }) => requestedNames.size === 0 || requestedNames.has(name));
const unknownNames = [...requestedNames].filter(
  (name) => !bookPages.some((page) => page.name === name),
);
if (unknownNames.length > 0) {
  throw new RangeError(`Unknown pages: ${unknownNames.join(', ')}`);
}
await ensureSprites(pages.flatMap(({ sprites }) => sprites));
for (const page of pages) {
  savePage(
    bookPaths.art,
    page.name,
    page.render((name) => loadSprite(name)),
  );
  process.stdout.write(`${page.name}\n`);
}
