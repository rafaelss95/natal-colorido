import { expect, test } from 'vitest';
import { aliasProblems } from '#source/checks/alias-rules';
import { parsedSource } from '#source/checks/syntax-tree';

function problemsOf(text: string): ReadonlyArray<string> {
  return aliasProblems('source/sample.ts', parsedSource('source/sample.ts', text));
}

test('a constant that only renames an import or a module constant fails', () => {
  expect(
    problemsOf(
      "import { DRAWING_COUNT } from '#source/store-numbers';\nconst drawingCount = DRAWING_COUNT;",
    ),
  ).toEqual([
    'source/sample.ts:2 renames DRAWING_COUNT to drawingCount, use DRAWING_COUNT directly',
  ]);
  expect(
    problemsOf(
      'const MARGIN_IN_PIXELS = 8;\nfunction frame(): void {\n  const left = MARGIN_IN_PIXELS;\n}',
    ),
  ).toEqual(['source/sample.ts:3 renames MARGIN_IN_PIXELS to left, use MARGIN_IN_PIXELS directly']);
});

test('a snapshot of a variable that changes stays', () => {
  expect(
    problemsOf(
      'let copyCount = 0;\nfunction share(): void {\n  copyCount += 1;\n  const shownCount = copyCount;\n}',
    ),
  ).toEqual([]);
  expect(
    problemsOf(
      'function move(unitX: number): number {\n  const normalY = unitX;\n  return normalY;\n}',
    ),
  ).toEqual([]);
});
