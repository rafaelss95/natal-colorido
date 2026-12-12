import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Sprite, SpriteName } from '#drawing/sprites/sprite.ts';
import { bookPaths } from '#drawing/book-paths.ts';
import { pageSpriteSources } from '#drawing/sprites/page-sprite-sources.ts';
import { buildPageSprite } from '#drawing/sprites/page-sprites.ts';
import { sheetPoses } from '#drawing/sprites/sheet-poses.ts';
import { buildSheetSprite } from '#drawing/sprites/sheet-sprites.ts';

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
  return JSON.parse(readFileSync(spriteFile(folder, name), 'utf8')) as Sprite;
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
