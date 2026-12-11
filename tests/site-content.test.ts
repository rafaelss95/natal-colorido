import { expect, test } from "vitest";
import { ButtonVariant } from "#source/button-variant.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { PageImage, ebook, previewPages } from "#source/ebook.ts";
import { IconName, IconSize, iconMarkup } from "#source/icons.ts";
import { PriceSize } from "#source/price-size.ts";
import { starPath } from "#source/star-path.ts";

const DAY_COUNT = 3;
const ICON_SCALE_COUNT = 5;
const PRICE_VARIANT_COUNT = 4;
const STAR_CENTER = 10;
const STAR_INNER_RADIUS_IN_PIXELS = 4;
const STAR_OUTER_RADIUS_IN_PIXELS = 10;

test("copy text fills named placeholders and keeps unknown ones", () => {
  expect(formatCopyText(copy.text.finalCountdownMany, { days: DAY_COUNT })).toBe(
    "Faltam 3 dias para o Natal",
  );
  expect(formatCopyText("{known} {unknown}", { known: "a" })).toBe("a {unknown}");
  expect(Object.values(copy.text).every((text) => text.trim().length > 0)).toBe(true);
});

test("the preview shows every page image once", () => {
  const images = previewPages.map(({ image }) => image);
  expect(images.toSorted()).toEqual(Object.values(PageImage).toSorted());
  expect(ebook.checkoutUrl?.startsWith("https://")).toBe(true);
  expect(ebook.pageCount).toBe(previewPages.length);
});

test("every icon has markup and every size is a pixel count", () => {
  expect(Object.keys(iconMarkup).toSorted()).toEqual(Object.values(IconName).toSorted());
  expect(Object.values(iconMarkup).every((markup) => markup.startsWith("<"))).toBe(true);
  expect(Object.values(IconSize).filter((size) => typeof size === "number")).toHaveLength(
    ICON_SCALE_COUNT,
  );
  expect(Object.values(ButtonVariant)).toEqual(["compact", "full"]);
  expect(Object.values(PriceSize)).toHaveLength(PRICE_VARIANT_COUNT);
});

test("a star path alternates outer and inner points", () => {
  expect(
    starPath(STAR_CENTER, STAR_CENTER, STAR_OUTER_RADIUS_IN_PIXELS, STAR_INNER_RADIUS_IN_PIXELS),
  ).toBe(
    "M10.0 0.0 L12.4 6.8 L19.5 6.9 L13.8 11.2 L15.9 18.1 L10.0 14.0 L4.1 18.1 L6.2 11.2 L0.5 6.9 L7.6 6.8 Z",
  );
});
