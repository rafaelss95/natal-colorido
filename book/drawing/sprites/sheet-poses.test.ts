import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { sheetPoses } from '#drawing/sprites/sheet-poses';
import { SpriteName } from '#drawing/sprites/sprite';
import { repositoryRoot } from '#tests/repository-root';

const bookFolder = join(repositoryRoot(), 'book');
const poseListFiles = ['drawing/sprites/sheet-poses.ts', 'drawing/sprites/sprite.ts'] as const;
const sheetFolder = join(bookFolder, 'originals', 'sheet');
const svgExtension = '.svg';

function codeTexts(): ReadonlyArray<string> {
  const texts: string[] = [];
  for (const path of readdirSync(bookFolder, { encoding: 'utf8', recursive: true })) {
    if (
      !path.endsWith('.ts') ||
      path.endsWith('.test.ts') ||
      poseListFiles.some((poseListFile) => path === poseListFile)
    ) {
      continue;
    }
    texts.push(readFileSync(join(bookFolder, path), 'utf8'));
  }
  return texts;
}

function leftoverPoses(): ReadonlyArray<string> {
  const texts = codeTexts();
  const leftovers: string[] = [];
  for (const fileName of readdirSync(sheetFolder)) {
    const name = fileName.slice(0, -svgExtension.length);
    const references = poseReferences(name);
    if (texts.some((text) => references.some((reference) => text.includes(reference)))) {
      continue;
    }
    leftovers.push(name);
  }
  return leftovers;
}

function missingSources(): ReadonlyArray<string> {
  const missing: string[] = [];
  for (const { source } of sheetPoses) {
    if (existsSync(join(sheetFolder, source))) {
      continue;
    }
    missing.push(source);
  }
  return missing;
}

function poseReferences(name: string): ReadonlyArray<string> {
  const entry = Object.entries(SpriteName).find(([, value]) => value === name);
  if (entry == null) {
    return [`'${name}'`];
  }
  const [key] = entry;
  return [`'${name}'`, `SpriteName.${key}`];
}

test('every colored pose reads a file of the character sheet', () => {
  expect(missingSources()).toEqual([]);
});

test('every pose of the character sheet is drawn by a page or a piece of the kit', () => {
  expect(leftoverPoses()).toEqual([]);
});
