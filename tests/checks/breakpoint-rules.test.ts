import { expect, test } from "vitest";
import { breakpointProblems } from "#source/checks/breakpoint-rules.ts";

test("breakpoints use named custom media", () => {
  expect(breakpointProblems("style.css", "@media (--small-screen) {}\n")).toEqual([]);
  expect(
    breakpointProblems("style.css", "@custom-media --small-screen (max-width: 45rem);\n"),
  ).toEqual([]);
  expect(breakpointProblems("style.css", "@media (max-width: 45rem) {}\n")).toEqual([
    "style.css uses a raw width media query instead of a named @custom-media breakpoint",
  ]);
  expect(breakpointProblems("style.css", "@media (width >= 80rem) {}\n")).toEqual([
    "style.css uses a raw width media query instead of a named @custom-media breakpoint",
  ]);
});
