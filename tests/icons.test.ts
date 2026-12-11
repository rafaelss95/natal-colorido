import { expect, test } from "vitest";
import { IconName, IconSize, iconMarkup } from "#source/icons.ts";

const ICON_SCALE_COUNT = 5;

test("every icon has markup and every size is a pixel count", () => {
  expect(Object.keys(iconMarkup).toSorted()).toEqual(Object.values(IconName).toSorted());
  expect(Object.values(iconMarkup).every((markup) => markup.startsWith("<"))).toBe(true);
  expect(Object.values(IconSize).filter((size) => typeof size === "number")).toHaveLength(
    ICON_SCALE_COUNT,
  );
});
