import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import {
  generatedAttributeProblems,
  GeneratedOutput,
  generatedCommand,
  generatedFiles,
  inputDigest,
  inputPaths,
  outputPaths,
  repositoryDigest,
  savedOutputsText,
  staleOutputProblems,
} from '#source/generated-files';
import { repositoryRoot } from '#tests/repository-root';

const digests = {
  [GeneratedOutput.BOOK]: { inputDigest: 'book in', outputDigest: 'book out' },
  [GeneratedOutput.DRAWING]: { inputDigest: 'drawing in', outputDigest: 'drawing out' },
  [GeneratedOutput.GIFT]: { inputDigest: 'gift in', outputDigest: 'gift out' },
  [GeneratedOutput.VIDEO]: { inputDigest: 'video in', outputDigest: 'video out' },
} as const;
const saved = {
  [GeneratedOutput.BOOK]: { ...digests.book, command: 'npm run book:build', files: [] },
  [GeneratedOutput.DRAWING]: { ...digests.drawing, command: 'npm run book:draw', files: [] },
  [GeneratedOutput.GIFT]: { ...digests.gift, command: 'npm run book:gift', files: [] },
  [GeneratedOutput.VIDEO]: { ...digests.video, command: 'npm run record:video', files: [] },
} as const;

test('each output names the command that rebuilds it', () => {
  expect(Object.values(GeneratedOutput).map((output) => generatedCommand(output))).toEqual([
    'npm run book:build',
    'npm run book:draw',
    'npm run book:gift',
    'npm run record:video',
  ]);
});

test('the digest does not depend on the order of the files', () => {
  const first = { content: 'one', path: 'a.ts' };
  const second = { content: 'two', path: 'b.ts' };
  expect(inputDigest([first, second])).toBe(inputDigest([second, first]));
  expect(inputDigest([first, second])).not.toBe(
    inputDigest([first, { ...second, content: 'three' }]),
  );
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

test('an output whose inputs changed asks for its command', () => {
  expect(staleOutputProblems(saved, digests)).toEqual([]);
  expect(
    staleOutputProblems({ ...saved, video: { ...saved.video, inputDigest: 'old in' } }, digests),
  ).toEqual(['the video output is out of date with its inputs: run npm run record:video']);
});

test('a generated file edited by hand asks for the command instead', () => {
  expect(
    staleOutputProblems({ ...saved, book: { ...saved.book, outputDigest: 'old out' } }, digests),
  ).toEqual([
    'the files of the book output changed outside npm run book:build: run npm run book:build instead of editing them',
  ]);
});

test('an output that was never made asks for its command', () => {
  const { gift: _gift, ...withoutGift } = saved;
  expect(staleOutputProblems(withoutGift, digests)).toEqual([
    'the gift output is out of date with its inputs: run npm run book:gift',
  ]);
});

test('each output lists the files it makes, and those files are found by prefix', () => {
  expect(generatedFiles(GeneratedOutput.VIDEO)).toEqual([
    'public/videos/game-preview.mp4',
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

test('the repository digest of an output is stable', () => {
  const root = repositoryRoot();
  expect(repositoryDigest(root, GeneratedOutput.DRAWING)).toBe(
    repositoryDigest(root, GeneratedOutput.DRAWING),
  );
});

test('the saved file keeps a short list of files on one line, as the formatter does', () => {
  const text = savedOutputsText({
    drawing: { ...saved.drawing, files: ['book/art/'] },
    video: {
      ...saved.video,
      files: Array.from(
        { length: 4 },
        (_value, index) => `public/videos/clip-${String(index)}.mp4`,
      ),
    },
  });
  expect(text).toContain('    "files": ["book/art/"],\n');
  expect(text).toContain('    "files": [\n      "public/videos/clip-0.mp4",\n');
  expect(JSON.parse(text)).toHaveProperty('video.command', 'npm run record:video');
});

test('git marks every tracked generated file as generated and unmergeable', () => {
  const gitAttributes = readFileSync(join(repositoryRoot(), '.gitattributes'), 'utf8');
  expect(generatedAttributeProblems(gitAttributes)).toEqual([]);
  expect(generatedAttributeProblems('* text=auto eol=lf\n')).toContain(
    '.gitattributes does not mark src/assets/game/** as generated: add "src/assets/game/** -merge linguist-generated"',
  );
});
