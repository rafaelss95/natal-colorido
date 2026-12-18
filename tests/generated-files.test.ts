import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import {
  baseFingerprint,
  currentFingerprint,
  deliveredDigestsText,
  fingerprint,
  generatedAttributeProblems,
  GeneratedOutput,
  generatedCommand,
  generatedFiles,
  generationOrder,
  inputPaths,
  outputPaths,
  outputsOfFile,
} from '#source/generated-files';
import { repositoryRoot } from '#tests/repository-root';

test('each output names the command that rebuilds it', () => {
  expect(Object.values(GeneratedOutput).map((output) => generatedCommand(output))).toEqual([
    'npm run book:build',
    'npm run book:draw',
    'npm run book:free-sample',
    'npm run book:gift',
    'npm run book:portraits',
    'npm run capture:share-image',
    'npm run record:video',
  ]);
});

test('inputs leave out tests and checks, and each output reads only what its build imports', () => {
  const paths = [
    'book/build/book-sheets.ts',
    'book/build/book-sheets.test.ts',
    'book/drawing/pages.ts',
    'source/checks/files.ts',
    'source/copy.ts',
    'src/sections/GamePainting.astro',
  ];
  expect(inputPaths(GeneratedOutput.BOOK, paths, [])).toEqual([]);
  expect(
    inputPaths(GeneratedOutput.BOOK, paths, ['book/build/book-sheets.ts', 'source/copy.ts']),
  ).toEqual(['book/build/book-sheets.ts', 'source/copy.ts']);
  expect(inputPaths(GeneratedOutput.DRAWING, paths, [])).toEqual(['book/drawing/pages.ts']);
  expect(inputPaths(GeneratedOutput.VIDEO, paths, ['src/sections/GamePainting.astro'])).toEqual([
    'src/sections/GamePainting.astro',
  ]);
});

test('each output lists the files it makes, and those files are found by prefix', () => {
  expect(generatedFiles(GeneratedOutput.VIDEO)).toEqual([
    'public/videos/game-preview.mp4',
    'src/assets/videos/game-preview-painted.jpg',
    'src/assets/videos/game-preview-poster.jpg',
  ]);
  expect(
    outputPaths(GeneratedOutput.BOOK, [
      'src/assets/game/bells-ink.webp',
      'src/assets/page-images.ts',
      'src/assets/pages/snowman.webp',
    ]),
  ).toEqual(['src/assets/game/bells-ink.webp', 'src/assets/pages/snowman.webp']);
});

test('git marks every tracked generated file as generated and unmergeable', () => {
  const gitAttributes = readFileSync(join(repositoryRoot(), '.gitattributes'), 'utf8');
  expect(generatedAttributeProblems(gitAttributes)).toEqual([]);
  expect(generatedAttributeProblems('* text=auto eol=lf\n')).toContain(
    '.gitattributes does not mark src/assets/game/** as generated: add "src/assets/game/** -merge linguist-generated"',
  );
});

test('the fingerprint does not depend on the order of the files and follows their content', () => {
  const first = { identity: 'one', path: 'a.ts' };
  const second = { identity: 'two', path: 'b.ts' };
  expect(fingerprint([first, second])).toBe(fingerprint([second, first]));
  expect(fingerprint([first, second])).not.toBe(
    fingerprint([first, { ...second, identity: 'three' }]),
  );
});

test('an output fingerprint is stable and can be read at any commit', () => {
  const root = repositoryRoot();
  expect(currentFingerprint(root, GeneratedOutput.DRAWING)).toBe(
    currentFingerprint(root, GeneratedOutput.DRAWING),
  );
  expect(baseFingerprint(root, GeneratedOutput.DRAWING, 'HEAD')).toMatch(/^[0-9a-f]{64}$/u);
});

test('the drawings come first, then the portraits, and the book comes before the gift card', () => {
  expect(generationOrder.indexOf(GeneratedOutput.DRAWING)).toBe(0);
  expect(generationOrder.indexOf(GeneratedOutput.PORTRAITS)).toBe(1);
  expect(generationOrder.indexOf(GeneratedOutput.BOOK)).toBeLessThan(
    generationOrder.indexOf(GeneratedOutput.GIFT),
  );
});

test('a changed file names the outputs whose command makes it', () => {
  expect(outputsOfFile('public/videos/game-preview.mp4')).toEqual([GeneratedOutput.VIDEO]);
  expect(outputsOfFile('book/art/bells.svg')).toEqual([GeneratedOutput.DRAWING]);
  expect(outputsOfFile('src/assets/characters/cast.webp')).toEqual([GeneratedOutput.PORTRAITS]);
  expect(outputsOfFile('book/delivered-files.json')).toEqual([
    GeneratedOutput.BOOK,
    GeneratedOutput.GIFT,
  ]);
});

test('the delivered digests are saved sorted, one file per line', () => {
  const text = deliveredDigestsText(
    Object.fromEntries([
      ['book/out/b.pdf', 'two'],
      ['book/out/a.pdf', 'one'],
    ]),
  );
  expect(text).toBe('{\n  "book/out/a.pdf": "one",\n  "book/out/b.pdf": "two"\n}\n');
});

test('the four files for the checkout platform have a saved digest', () => {
  const text = readFileSync(join(repositoryRoot(), 'book', 'delivered-files.json'), 'utf8');
  expect(Object.keys(JSON.parse(text) as Record<string, string>)).toEqual([
    'book/out/correio-do-crispim-cartao.png',
    'book/out/correio-do-crispim.pdf',
    'book/out/natal-colorido.pdf',
    'book/out/pinte-por-numero.pdf',
  ]);
});
