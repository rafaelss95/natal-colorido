import { expect, test } from 'vitest';
import {
  GeneratedOutput,
  generatedCommand,
  inputDigest,
  inputPaths,
  repositoryDigest,
  staleOutputProblems,
} from '#source/generated-inputs';
import { repositoryRoot } from '#tests/repository-root';

const digests = {
  [GeneratedOutput.BOOK]: 'book digest',
  [GeneratedOutput.DRAWING]: 'drawing digest',
  [GeneratedOutput.GIFT]: 'gift digest',
  [GeneratedOutput.VIDEO]: 'video digest',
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

test('inputs leave out tests and checks', () => {
  const paths = [
    'book/build/book-sheets.ts',
    'book/build/book-sheets.test.ts',
    'book/drawing/pages.ts',
    'source/checks/files.ts',
    'source/copy.ts',
    'src/sections/GamePainting.astro',
  ];
  expect(inputPaths(GeneratedOutput.BOOK, paths)).toEqual([
    'book/build/book-sheets.ts',
    'source/copy.ts',
  ]);
  expect(inputPaths(GeneratedOutput.DRAWING, paths)).toEqual(['book/drawing/pages.ts']);
  expect(inputPaths(GeneratedOutput.VIDEO, paths)).toEqual([
    'source/copy.ts',
    'src/sections/GamePainting.astro',
  ]);
});

test('an output whose inputs changed asks for its command', () => {
  expect(staleOutputProblems(digests, digests)).toEqual([]);
  expect(staleOutputProblems({ ...digests, video: 'old digest' }, digests)).toEqual([
    'the video output is out of date with its inputs: run npm run record:video',
  ]);
});

test('the repository digest of an output is stable', () => {
  const root = repositoryRoot();
  expect(repositoryDigest(root, GeneratedOutput.DRAWING)).toBe(
    repositoryDigest(root, GeneratedOutput.DRAWING),
  );
});
