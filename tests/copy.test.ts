import { expect, test } from "vitest";
import { copy, formatCopyText } from "#source/copy.ts";

const DAY_COUNT = 3;

test("copy text fills named placeholders and keeps unknown ones", () => {
  expect(formatCopyText(copy.text.finalCountdownMany, { days: DAY_COUNT })).toBe(
    "Faltam 3 dias para o Natal",
  );
  expect(formatCopyText("{known} {unknown}", { known: "a" })).toBe("a {unknown}");
  expect(Object.values(copy.text).every((text) => text.trim().length > 0)).toBe(true);
});
