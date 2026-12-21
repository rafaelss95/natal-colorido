import type { SpriteName } from '#drawing/sprites/sprite';
import { scriptArguments } from '#drawing/kit/command-line';
import { buildSprite, spriteNames } from '#drawing/sprites/sprite-store';

class UnknownSpriteError extends Error {
  constructor(name: string) {
    super(`There is no sprite named ${name}.`);
    this.name = 'UnknownSpriteError';
  }
}

const spritesByName: ReadonlyMap<string, SpriteName> = new Map(
  spriteNames.map((sprite) => [sprite, sprite]),
);
const requestedNames = scriptArguments();
const names: ReadonlyArray<string> = requestedNames.length === 0 ? spriteNames : requestedNames;
for (const name of names) {
  const sprite = spritesByName.get(name);
  if (sprite == null) {
    throw new UnknownSpriteError(name);
  }
  await buildSprite(sprite);
  process.stdout.write(`${name}\n`);
}
