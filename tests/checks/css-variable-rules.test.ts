import { expect, test } from "vitest";
import { cssVariableProblems } from "#source/checks/css-variable-rules.ts";

test("every custom property in use is declared", () => {
  const sourceTexts = [
    { filePath: "base.css", text: ":root {\n  --color-gold: gold;\n}\n@property --angle {}\n" },
    {
      filePath: "card.astro",
      text: "<div></div>\n<style>\n  .card { color: var(--color-gold); rotate: var(--angle); }\n  .glow { color: var(--color-glow); }\n</style>\n",
    },
    { filePath: "motion.ts", text: "element.style.setProperty('--offset', '1rem');\n" },
    { filePath: "notes.md", text: "var(--color-red)\n" },
    {
      filePath: "spin.css",
      text: ".spin {\n  rotate: var(--offset);\n  color: var(--color-red);\n}\n",
    },
  ];
  expect(cssVariableProblems(sourceTexts)).toEqual([
    "card.astro:3 uses undefined CSS custom property --color-glow",
    "spin.css:3 uses undefined CSS custom property --color-red",
  ]);
});
