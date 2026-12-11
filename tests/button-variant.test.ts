import { expect, test } from "vitest";
import { ButtonVariant } from "#source/button-variant.ts";

test("a button comes in a compact and a full variant", () => {
  expect(Object.values(ButtonVariant)).toEqual(["compact", "full"]);
});
