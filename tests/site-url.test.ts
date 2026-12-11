import { expect, test } from "vitest";
import { siteUrl } from "#source/site-url.ts";

const TOO_LONG_BRANCH_LENGTH = 60;

test("production and local builds use the production address", () => {
  expect(siteUrl(null)).toBe("https://natal-colorido.espacocriativo.workers.dev");
  expect(siteUrl("main")).toBe("https://natal-colorido.espacocriativo.workers.dev");
});

test("a branch build uses the address of its Preview", () => {
  expect(siteUrl("site-astro-port")).toBe(
    "https://site-astro-port-natal-colorido.espacocriativo.workers.dev",
  );
  expect(siteUrl("Feature/New_Page")).toBe(
    "https://feature-new-page-natal-colorido.espacocriativo.workers.dev",
  );
});

test("a branch name that cannot become a Preview label falls back to production", () => {
  expect(siteUrl("---")).toBe("https://natal-colorido.espacocriativo.workers.dev");
  expect(siteUrl("a".repeat(TOO_LONG_BRANCH_LENGTH))).toBe(
    "https://natal-colorido.espacocriativo.workers.dev",
  );
});
