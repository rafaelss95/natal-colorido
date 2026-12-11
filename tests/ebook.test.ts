import { expect, test } from "vitest";
import { SamplePage, ebook, samplePages } from "#source/ebook.ts";

test("the samples show every sample page once and fewer pages than the book", () => {
  const images = samplePages.map(({ image }) => image);
  expect(images.toSorted()).toEqual(Object.values(SamplePage).toSorted());
  expect(ebook.pageCount).toBeGreaterThan(samplePages.length);
  expect(ebook.checkoutUrl?.startsWith("https://")).toBe(true);
});
