import type { Locator } from '@playwright/test';
import { MissingPartError } from '#tests/browser/missing-part-error';

export async function requiredBox(locator: Locator, part: string): Promise<Box> {
  const box = await locator.boundingBox();
  if (box == null) {
    throw new MissingPartError(part);
  }
  return box;
}

export type Box = Exclude<Awaited<ReturnType<Locator['boundingBox']>>, null>;
