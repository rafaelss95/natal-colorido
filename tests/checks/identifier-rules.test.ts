import { expect, test } from "vitest";
import { identifierProblems } from "#source/checks/identifier-rules.ts";

const elementLookup = ["document.getElement", "ById('hero')"].join("");
const hashSelector = ["querySelector('", "#hero')"].join("");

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
