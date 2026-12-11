import { expect, test } from "vitest";
import { stripMarkupBlankLines } from "#source/checks/astro-format.ts";
import { frontmatterSection, scriptSections, templateText } from "#source/checks/astro-sections.ts";
import { classProblems } from "#source/checks/class-rules.ts";
import { hrefProblems } from "#source/checks/href-rules.ts";
import { identifierProblems } from "#source/checks/identifier-rules.ts";
import { markupProblems } from "#source/checks/markup-rules.ts";

const commentOpening = ["<", "!--"].join("");
const elementLookup = ["document.getElement", "ById('hero')"].join("");
const interpolation = ["$", "{label}"].join("");
const hashSelector = ["querySelector('", "#hero')"].join("");
const stateClass = ["class=", '"card ', 'is-open"'].join("");

test("astro sections split frontmatter, scripts, and template", () => {
  const text =
    "---\nconst title = copy.text.title;\n---\n<h1>{title}</h1>\n<script lang='tsx'>\nrun();\n</script>\n";
  expect(frontmatterSection(text)?.text).toBe("\nconst title = copy.text.title;");
  expect(scriptSections(text).map((section) => section.text)).toEqual(["\nrun();\n"]);
  expect(templateText(text)).toBe("<h1>{title}</h1>\n<script lang='tsx'>\nrun();\n</script>\n");
  expect(templateText("<p>{text}</p>\n")).toBe("<p>{text}</p>\n");
  expect(templateText("---\nconst open = 1;\n")).toBe("");
  expect(frontmatterSection("<p></p>")).toBeNull();
});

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

test("interactive state is a data attribute instead of a class", () => {
  expect(classProblems("card.astro", `<div ${stateClass}></div>\n`)).toEqual([
    "card.astro uses a state class",
  ]);
  expect(classProblems("card.astro", '<div class="card" data-open></div>\n')).toEqual([]);
  expect(classProblems("card.ts", ["element.classList.add('", "has-focus')"].join(""))).toEqual([
    "card.ts uses a state class",
  ]);
  expect(classProblems("card.ts", `const markup = '<div ${stateClass}></div>';\n`)).toEqual([
    "card.ts uses a state class",
  ]);
  expect(classProblems("card.css", [".card", ".is-open {}"].join(""))).toEqual([
    "card.css uses a state class",
  ]);
  expect(classProblems("card.css", ".card[data-open] {}")).toEqual([]);
  expect(classProblems("notes.md", `<div ${stateClass}></div>\n`)).toEqual([]);
});

test("an id is the skip target or the target of a reference", () => {
  const sourceTexts = [
    {
      filePath: "page.astro",
      text: [
        '<main id="content"></main>',
        '<label for="email"></label><input id="email">',
        '<div id="loose"></div>',
        '<svg><use href="#star"></use><path fill="url(#glow)"></path><g id="star"></g><g id="glow"></g></svg>',
        '<button aria-controls="menu panel"></button><ul id="menu"></ul>',
        '<a href="/#offer"></a><section id="offer"></section><section id="faq"></section>',
        "",
      ].join("\n"),
    },
    {
      filePath: "menu.ts",
      text: `${elementLookup};\n${hashSelector};\ndocument.querySelector('#menu');\n`,
    },
    { filePath: "links.ts", text: 'export const faqHref = "/#faq";\n' },
    { filePath: "style.css", text: "#menu { color: #fff; }\n#loose { color: #abcdef12; }\n" },
    { filePath: "main.css", text: '@import "#styles/reset.css";\n' },
    { filePath: "notes.md", text: '<div id="ignored"></div>\n' },
  ];
  expect(identifierProblems(sourceTexts)).toEqual([
    "page.astro gives loose an id",
    "menu.ts uses getElementById",
    "menu.ts selects #hero",
    "style.css selects #loose",
  ]);
});

test("astro formatting strips markup blank lines and spaces css rules", () => {
  const text =
    "---\nconst a = 1;\n---\n\n<div>\n\n  <p></p>\n</div>\n<style>\n  .a {}\n  .b {}\n</style>\n\n\n";
  expect(stripMarkupBlankLines(text)).toBe(
    "---\nconst a = 1;\n---\n<div>\n  <p></p>\n</div>\n<style>\n  .a {}\n\n  .b {}\n</style>\n",
  );
  expect(stripMarkupBlankLines("<p></p>\n\n<p></p>\n\n")).toBe("<p></p>\n<p></p>\n");
  expect(stripMarkupBlankLines("---\nconst a = 1;\n---\n")).toBe("---\nconst a = 1;\n---\n");
  expect(stripMarkupBlankLines("---\nconst open = 1;\n")).toBe("---\nconst open = 1;\n");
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
