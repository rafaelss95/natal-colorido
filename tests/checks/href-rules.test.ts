import { expect, test } from "vitest";
import { hrefProblems } from "#source/checks/href-rules.ts";

test("an internal href is root relative and a hash needs a page path or the skip link", () => {
  const text = [
    '<a class="skip-link" href="#content"></a>',
    '<a href="#gifts"></a>',
    '<a href="/#gifts"></a>',
    '<a href="/natal/#gifts"></a>',
    '<a href="/#"></a>',
    '<a href="gifts"></a>',
    '<a href="/gifts"></a>',
    '<a href="https://example.com/#top"></a>',
    "<a href='mailto:santa@example.com'></a>",
    "<a href={url}></a>",
    "<a></a>",
    "",
  ].join("\n");
  expect(hrefProblems("links.astro", text)).toEqual([
    "links.astro uses a hash href",
    "links.astro uses a hash href",
    "links.astro uses a relative href",
  ]);
  expect(hrefProblems("links.ts", text)).toEqual([]);
});
