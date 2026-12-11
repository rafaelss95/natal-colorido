import { expect, test } from "vitest";
import { markupProblems } from "#source/checks/markup-rules.ts";

const commentOpening = ["<", "!--"].join("");
const interpolation = ["$", "{label}"].join("");

test("markup has no comment, inline style, literal copy, or blank line", () => {
  const text = [
    "---",
    "const label = copy.text.label;",
    "---",
    `${commentOpening} note -->`,
    '<section class="hero" style="color: red">',
    "  Merry Christmas",
    "",
    "  <img alt='Snow' src='/snow.png'>",
    "  <p title={label}>{'Ho ho ho'}</p>",
    `  <p aria-label={\`Gift ${interpolation}\`}>{label}</p>`,
    "  <p data-label='Kept'>{label}</p>",
    "  <style>",
    "",
    "    .hero { gap: 1rem; }",
    "  </style>",
    "  <script>",
    "",
    "    run('Inside a script');",
    "  </script>",
    "</section>",
    "",
  ].join("\n");
  expect(markupProblems("hero.astro", text)).toEqual([
    "hero.astro has a comment",
    "hero.astro uses an inline style",
    "hero.astro has visible text outside source/copy.ts",
    "hero.astro has a blank line inside html",
    "hero.astro uses img instead of the Astro Image component",
  ]);
});

test("visible copy is found in attributes, expressions, and fragments", () => {
  expect(markupProblems("a.astro", "<Image alt='Snow' src={snow} />\n")).toEqual([
    "a.astro has visible text outside source/copy.ts",
  ]);
  expect(markupProblems("b.astro", "<p>{'Ho'}</p>\n")).toEqual([
    "b.astro has visible text outside source/copy.ts",
  ]);
  expect(markupProblems("c.astro", "<p title={`Gift`}></p>\n")).toEqual([
    "c.astro has visible text outside source/copy.ts",
  ]);
  expect(markupProblems("d.astro", "<>Snow</>\n")).toEqual([
    "d.astro has visible text outside source/copy.ts",
  ]);
  expect(markupProblems("e.astro", "<p class='x' data-title='Kept'>{label}</p>\n")).toEqual([]);
  expect(markupProblems("f.astro", "<p title={label} value={count}></p>\n")).toEqual([]);
  expect(markupProblems("source/copy.ts", "<p>Feliz Natal</p>\n")).toEqual([]);
  expect(markupProblems("g.astro", "---\nconst open = 1;\n")).toEqual([]);
  expect(markupProblems("notes.md", "<p>Snow</p>\n")).toEqual([]);
});

test("html attributes are alphabetical", () => {
  expect(markupProblems("a.html", '<a href="/" class="link">{x}</a>\n')).toEqual([
    "a.html must sort html attributes alphabetically on <a>",
  ]);
  expect(markupProblems("b.html", '<a class="link one" hidden href="/">{x}</a>\n')).toEqual([]);
  expect(
    markupProblems(
      "c.astro",
      '<Card title={x} class="a" />\n<a {...rest} href="/" class="b"></a>\n',
    ),
  ).toEqual([]);
  expect(markupProblems("d.astro", '<input type="checkbox" checked>\n')).toEqual([
    "d.astro must sort html attributes alphabetically on <input>",
  ]);
});

test("an astro page uses the Image component", () => {
  expect(markupProblems("gift.astro", "<img alt={label} src={gift}>\n")).toEqual([
    "gift.astro uses img instead of the Astro Image component",
  ]);
  expect(markupProblems("gift.html", "<img alt={label} src={gift}>\n")).toEqual([]);
});

test("a disabled control explains itself", () => {
  expect(markupProblems("first.astro", "<button disabled>{label}</button>\n")).toEqual([
    "first.astro has a disabled control without aria-describedby",
  ]);
  expect(markupProblems("second.astro", '<a aria-disabled="true" href="/">{label}</a>\n')).toEqual([
    "second.astro has a disabled control without aria-describedby",
  ]);
  expect(markupProblems("third.astro", "<button disabled={isClosed}>{label}</button>\n")).toEqual([
    "third.astro has a disabled control without aria-describedby",
  ]);
  const described = [
    '<button aria-describedby="reason" disabled>{label}</button>',
    '<button data-part="disabled-reason" title={hint}>{label}</button>',
    "",
  ].join("\n");
  expect(markupProblems("fourth.astro", described)).toEqual([]);
});
