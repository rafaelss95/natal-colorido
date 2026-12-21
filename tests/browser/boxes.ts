import type { Locator } from '@playwright/test';
import { MissingPartError } from '#tests/browser/missing-part-error';

const EDGE_TOLERANCE_IN_PIXELS = 1;

export function overlaps(one: Box | null, other: Box | null): boolean {
  if (one == null || other == null) {
    return true;
  }
  const overlapsSideways =
    one.x + EDGE_TOLERANCE_IN_PIXELS < other.x + other.width &&
    other.x + EDGE_TOLERANCE_IN_PIXELS < one.x + one.width;
  const overlapsUpright =
    one.y + EDGE_TOLERANCE_IN_PIXELS < other.y + other.height &&
    other.y + EDGE_TOLERANCE_IN_PIXELS < one.y + one.height;
  return overlapsSideways && overlapsUpright;
}

export async function requiredBox(locator: Locator, part: string): Promise<Box> {
  const box = await locator.boundingBox();
  if (box == null) {
    throw new MissingPartError(part);
  }
  return box;
}

export type Box = Exclude<Awaited<ReturnType<Locator['boundingBox']>>, null>;
