import type { SpriteName } from '#drawing/sprites/sprite.ts';
import { scriptArguments } from '#drawing/kit/command-line.ts';
import { buildSprite, spriteNames } from '#drawing/sprites/sprite-store.ts';

const requestedNames = scriptArguments();
const names: ReadonlyArray<string> = requestedNames.length === 0 ? spriteNames : requestedNames;
for (const name of names) {
  if (!spriteNames.some((known) => known === name)) {
    throw new RangeError(`Unknown sprite: ${name}`);
  }
  await buildSprite(name as SpriteName);
  process.stdout.write(`${name}\n`);
}
