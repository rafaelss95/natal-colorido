import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Sprite, SpriteName } from '#drawing/sprites/sprite.ts';
import { ensureSprites, loadSprite } from '#drawing/sprites/sprite-store.ts';

const BOUNDS_FRACTION_DIGIT_COUNT = 2;
const CLIP_IDENTIFIER = 'pose';
const IDENTIFIER_PLACEHOLDER = '{id}';

export function colorPoseSvg({ bounds, color }: Sprite): string {
  const viewBox = [bounds.left, bounds.top, bounds.width, bounds.height]
    .map((value) => value.toFixed(BOUNDS_FRACTION_DIGIT_COUNT))
    .join(' ');
  const body = color.replaceAll(IDENTIFIER_PLACEHOLDER, CLIP_IDENTIFIER);
  return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">${body}</svg>\n`;
}

export function colorPoseUrl({ colorPoseFolder }: GiftKitAssets, name: SpriteName): string {
  return pathToFileURL(join(colorPoseFolder, `${name}.svg`)).href;
}

export function linePoseUrl({ linePoseFolder }: GiftKitAssets, name: string): string {
  return pathToFileURL(join(linePoseFolder, `${name}.svg`)).href;
}

export async function writeColorPoses(
  { colorPoseFolder }: GiftKitAssets,
  names: ReadonlyArray<SpriteName>,
): Promise<void> {
  await ensureSprites(names);
  mkdirSync(colorPoseFolder, { recursive: true });
  for (const name of names) {
    writeFileSync(join(colorPoseFolder, `${name}.svg`), colorPoseSvg(loadSprite(name)));
  }
}

export type GiftKitAssets = { artFolder: string; colorPoseFolder: string; linePoseFolder: string };
