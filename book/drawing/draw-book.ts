import { join } from 'node:path';
import { bookPaths } from '#drawing/book-paths';
import { scriptArguments } from '#drawing/kit/command-line';
import { savePage } from '#drawing/kit/save-drawing';
import { bookPages } from '#drawing/pages';
import { ensureSprites, loadSprite } from '#drawing/sprites/sprite-store';
import { GeneratedOutput, saveRepositoryDigest } from '#source/generated-inputs';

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
if (requestedNames.size === 0) {
  saveRepositoryDigest(join(bookPaths.book, '..'), GeneratedOutput.DRAWING);
}
