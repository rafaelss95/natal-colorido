import { expect, test } from "vitest";
import { reducedMotionProblems } from "#source/checks/motion-rules.ts";

test("styles that animate respect reduced motion", () => {
  const animated = ".snow { animation: fall 2s; }\n";
  expect(reducedMotionProblems([animated])).toEqual([
    "styles animate without a prefers-reduced-motion: reduce rule",
  ]);
  const reduced = "@media (prefers-reduced-motion: reduce) { .snow { animation: none; } }\n";
  expect(reducedMotionProblems([animated, reduced])).toEqual([]);
  expect(reducedMotionProblems([".snow { transition: none; animation-name: none; }\n"])).toEqual(
    [],
  );
  expect(reducedMotionProblems([".card { content: 'transition: 1s'; }\n"])).toEqual([]);
});
