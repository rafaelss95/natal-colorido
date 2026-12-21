import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Sprite, SpriteBounds, SpriteName } from '#drawing/sprites/sprite';
import { bookPaths } from '#drawing/book-paths';
import { pageSpriteSources } from '#drawing/sprites/page-sprite-sources';
import { buildPageSprite } from '#drawing/sprites/page-sprites';
import { sheetPoses } from '#drawing/sprites/sheet-poses';
import { buildSheetSprite } from '#drawing/sprites/sheet-sprites';
import { jsonValue, numberAt, textAt } from '#source/json-values';

const SHEET_FOLDER = 'sheet';
export const spriteNames = [
  pageSpriteSources.map(({ name }) => name),
  sheetPoses.map(({ name }) => name),
].flat();

export async function buildSprite(name: SpriteName, folder = bookPaths.sprites): Promise<Sprite> {
  const sprite = await createSprite(name);
  mkdirSync(folder, { recursive: true });
  writeFileSync(spriteFile(folder, name), `${JSON.stringify(sprite)}\n`);
  return sprite;
}

export async function ensureSprites(
  names: ReadonlyArray<SpriteName>,
  folder = bookPaths.sprites,
): Promise<void> {
  for (const name of new Set(names)) {
    if (existsSync(spriteFile(folder, name))) {
      continue;
    }
    await buildSprite(name, folder);
  }
}

export function loadSprite(name: SpriteName, folder = bookPaths.sprites): Sprite {
  const saved = jsonValue(readFileSync(spriteFile(folder, name), 'utf8'));
  const bounds = {
    height: numberAt(saved, ['bounds', 'height']),
    left: numberAt(saved, ['bounds', 'left']),
    top: numberAt(saved, ['bounds', 'top']),
    width: numberAt(saved, ['bounds', 'width']),
  };
  const color = textAt(saved, ['color']);
  const line = textAt(saved, ['line']);
  if (color == null || line == null || !hasEveryNumber(bounds)) {
    throw new BrokenSpriteError(name);
  }
  return { bounds, color, line };
}

function hasEveryNumber(
  bounds: Readonly<Record<keyof SpriteBounds, number | null>>,
): bounds is SpriteBounds {
  return Object.values(bounds).every((value) => value != null);
}

function createSprite(name: SpriteName): Promise<Sprite> {
  const pageSource = pageSpriteSources.find((source) => source.name === name);
  if (pageSource != null) {
    return buildPageSprite(bookPaths.book, pageSource);
  }
  const pose = sheetPoses.find((candidate) => candidate.name === name);
  if (pose == null) {
    throw new RangeError(`No source for the sprite ${name}`);
  }
  return buildSheetSprite(join(bookPaths.originals, SHEET_FOLDER), pose);
}

function spriteFile(folder: string, name: SpriteName): string {
  return join(folder, `${name}.json`);
}

export class BrokenSpriteError extends Error {
  constructor(name: string) {
    super(`The saved sprite ${name} is missing its bounds or its drawings.`);
    this.name = 'BrokenSpriteError';
  }
}
