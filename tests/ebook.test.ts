import { expect, test } from "vitest";
import { PageImage, ebook, previewPages } from "#source/ebook.ts";

test("the preview shows every page image once", () => {
  const images = previewPages.map(({ image }) => image);
  expect(images.toSorted()).toEqual(Object.values(PageImage).toSorted());
  expect(ebook.checkoutUrl?.startsWith("https://")).toBe(true);
  expect(ebook.pageCount).toBe(previewPages.length);
});
