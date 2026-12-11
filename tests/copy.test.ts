import { expect, test } from "vitest";
import { copy, formatCopyText } from "#source/copy.ts";

const DAY_COUNT = 3;

test("copy text fills named placeholders and keeps unknown ones", () => {
  expect(formatCopyText("{days} days left", { days: DAY_COUNT })).toBe("3 days left");
  expect(formatCopyText("{known} {unknown}", { known: "a" })).toBe("a {unknown}");
  expect(Object.values(copy.text).every((text) => text.trim().length > 0)).toBe(true);
});
