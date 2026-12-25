import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { bookPaths } from '#drawing/book-paths';
import { sheetPoses } from '#drawing/sprites/sheet-poses';
import { SpriteName } from '#drawing/sprites/sprite';

const poseListFiles = ['drawing/sprites/sheet-poses.ts', 'drawing/sprites/sprite.ts'] as const;
const SHEET_FOLDER = join(bookPaths.originals, 'sheet');
const SVG_EXTENSION = '.svg';
const spriteKeys: ReadonlyMap<string, string> = new Map(
  Object.entries(SpriteName).map(([key, value]) => [value, key]),
);

function codeTexts(): ReadonlyArray<string> {
  const texts: string[] = [];
  for (const path of readdirSync(bookPaths.book, { encoding: 'utf8', recursive: true })) {
    if (
      !path.endsWith('.ts') ||
      path.endsWith('.test.ts') ||
      poseListFiles.some((poseListFile) => path === poseListFile)
    ) {
      continue;
    }
    texts.push(readFileSync(join(bookPaths.book, path), 'utf8'));
  }
  return texts;
}

function leftoverPoses(): ReadonlyArray<string> {
  const texts = codeTexts();
  const leftovers: string[] = [];
  for (const path of readdirSync(SHEET_FOLDER, { encoding: 'utf8', recursive: true })) {
    if (!path.endsWith(SVG_EXTENSION)) {
      continue;
    }
    const pose = path.slice(0, -SVG_EXTENSION.length);
    const references = poseReferences(pose);
    if (texts.some((text) => references.some((reference) => text.includes(reference)))) {
      continue;
    }
    leftovers.push(pose);
  }
  return leftovers;
}

function missingSources(): ReadonlyArray<string> {
  const missing: string[] = [];
  for (const { source } of sheetPoses) {
    if (existsSync(join(SHEET_FOLDER, source))) {
      continue;
    }
    missing.push(source);
  }
  return missing;
}

function poseReferences(pose: string): ReadonlyArray<string> {
  const spriteName = pose.replaceAll('/', '-');
  const key = spriteKeys.get(spriteName);
  return key == null ? [`'${pose}'`] : [`'${pose}'`, `SpriteName.${key}`];
}

test('every colored pose reads a file of the character sheet', () => {
  expect(missingSources()).toStrictEqual([]);
});

test('every pose of the character sheet is drawn by a page or a piece of the kit', () => {
  expect(leftoverPoses()).toStrictEqual([]);
});
