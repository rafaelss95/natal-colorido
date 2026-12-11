import { expect, test } from "vitest";
import { starPath } from "#source/star-path.ts";

const STAR_CENTER = 10;
const STAR_INNER_RADIUS_IN_PIXELS = 4;
const STAR_OUTER_RADIUS_IN_PIXELS = 10;

test("a star path alternates outer and inner points", () => {
  expect(
    starPath(STAR_CENTER, STAR_CENTER, STAR_OUTER_RADIUS_IN_PIXELS, STAR_INNER_RADIUS_IN_PIXELS),
  ).toBe(
    "M10.0 0.0 L12.4 6.8 L19.5 6.9 L13.8 11.2 L15.9 18.1 L10.0 14.0 L4.1 18.1 L6.2 11.2 L0.5 6.9 L7.6 6.8 Z",
  );
});
