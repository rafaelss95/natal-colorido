import { join } from "node:path";
import { expect, test } from "vitest";
import { styleFilePatterns, stylelintConfiguration } from "#source/stylelint/configuration.ts";
import { lintStyleCode } from "#source/stylelint/lint.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

async function ruleNames(code: string, fileName: string): Promise<ReadonlyArray<string>> {
  const {
    results: [result],
  } = await lintStyleCode(repositoryRoot(), code, join(repositoryRoot(), fileName));
  return (result?.warnings ?? []).map(({ rule }) => rule).toSorted();
}

test("the configuration adds the project rules to the strict rules file", () => {
  const { plugins, rules = {} } = stylelintConfiguration(repositoryRoot());
  expect(plugins).toHaveLength(Object.keys(rules).filter((name) => name.includes("/")).length);
  expect(rules["declaration-no-important"]).toBe(true);
  expect(styleFilePatterns).toEqual(["src/**/*.astro", "src/**/*.css"]);
});

test("the strict rules reject ids, important, named colors, and pixels", async () => {
  const style = ["#card {", "  color: red !important;", "  width: 10px;", "}", ""].join("\n");
  await expect(ruleNames(style, "src/styles/card.css")).resolves.toEqual([
    "color-named",
    "declaration-no-important",
    "natal-colorido/values",
    "natal-colorido/values",
    "natal-colorido/values",
    "selector-max-id",
    "unit-allowed-list",
  ]);
});

test("only the reset may force hidden elements with important", async () => {
  const style = "[hidden] {\n  display: none !important;\n}\n";
  await expect(ruleNames(style, "src/styles/reset.css")).resolves.toEqual([]);
  await expect(ruleNames(style, "src/styles/layout.css")).resolves.toEqual([
    "declaration-no-important",
  ]);
});

test("style blocks in Astro components are linted through the HTML syntax", async () => {
  const component = [
    "---",
    "---",
    "<style>",
    "  .card {",
    "    color: red;",
    "  }",
    "</style>",
    "",
  ];
  await expect(ruleNames(component.join("\n"), "src/components/Card.astro")).resolves.toEqual([
    "color-named",
    "natal-colorido/values",
  ]);
});
