import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { commitTypeTokens } from "#source/checks/commit-type.ts";
import { checkSourceRules } from "#source/checks/source-rules.ts";
import { repositoryRoot } from "#tests/repository-root.ts";
import { writeTree } from "#tests/temporary-files.ts";

const EM_DASH_CODE_POINT = 0x20_14;
const LIST_MARKER_LENGTH = 2;
const REPOSITORY_CHECK_TIMEOUT_IN_MILLISECONDS = 30_000;
const writtenRulePaths = [
  ".github/pull_request_template.md",
  "AGENTS.md",
  "README.md",
  "docs/coding-standards.md",
  "docs/lint-exceptions.md",
] as const;

test(
  "the repository follows its own source rules",
  () => {
    expect(checkSourceRules(repositoryRoot())).toEqual([]);
  },
  REPOSITORY_CHECK_TIMEOUT_IN_MILLISECONDS,
);

test("a site file is checked by every rule that applies to it", () => {
  const root = writeTree({
    "package.json": '{ "scripts": {} }',
    "src/components/Card.astro": [
      "---",
      ['import { copy } from "', '../copy.ts";'].join(""),
      "const label = copy.text.label;",
      "---",
      "<div class='card' data-part='card'>{label}</div>",
      "<style>",
      "  .card { animation: glow 1s; color: var(--color-gold); }",
      "  .card { gap: 1rem; }",
      "</style>",
      "",
    ].join("\n"),
    "src/scripts/menu.ts": "const isOpen = true;\n\nconst count = 1;\n",
    "src/styles/main.css":
      ":root {\n  --color-gold: gold;\n}\n\n@media (max-width: 45rem) {\n  .a .b .c .d {}\n}\n",
  });
  expect(checkSourceRules(root)).toEqual([
    ".oxlintrc.json is missing",
    `${join(root, "package.json")} does not check blank lines inside functions`,
    `${join(root, "package.json")} does not check Astro formatting`,
    `${join(root, "src/components/Card.astro")} uses a relative import ../copy.ts`,
    `${join(root, "src/components/Card.astro")} must keep a blank line after the import block`,
    `${join(root, "src/components/Card.astro")} must keep one blank line between CSS rules at line 3`,
    `${join(root, "src/scripts/menu.ts")} has a blank line between const declarations`,
    `${join(root, "src/styles/main.css")} uses a raw width media query instead of a named @custom-media breakpoint`,
    `${join(root, "src/styles/main.css")} selector is nested 4 levels deep`,
    `${join(root, "src/styles/main.css")} has a top-level @media (max-width: 45rem), nest it in the rule it changes`,
    "CSS animation glow has no keyframes",
    "styles animate without a prefers-reduced-motion: reduce rule",
  ]);
});

test("the readme lists every commit type", () => {
  const readme = readFileSync(join(repositoryRoot(), "README.md"), "utf8");
  expect(commitTypeList(readme)).toEqual(commitTypeTokens().toSorted());
});

test("the written rules keep prose free of an em dash or a semicolon", () => {
  for (const path of writtenRulePaths) {
    const prose = readFileSync(join(repositoryRoot(), path), "utf8").replaceAll(/`[^`]*`/gu, "");
    expect(prose).not.toContain(String.fromCodePoint(EM_DASH_CODE_POINT));
    expect(prose).not.toContain(";");
    expect(prose).not.toContain(["ch", "ore"].join(""));
  }
});

function commitTypeList(readme: string): ReadonlyArray<string> {
  const start = readme.indexOf("<!-- sort:commit-types -->");
  const end = readme.indexOf("<!-- /sort:commit-types -->");
  const items: string[] = [];
  for (const line of readme.slice(start, end).split("\n")) {
    if (!line.startsWith("- ")) {
      continue;
    }
    items.push(line.slice(LIST_MARKER_LENGTH).trim());
  }
  return items;
}
