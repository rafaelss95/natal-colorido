import { join } from "node:path";
import { expect, test } from "vitest";
import { abbreviationProblems } from "#source/checks/abbreviation-rules.ts";
import { browserTestProblems } from "#source/checks/browser-test-rules.ts";
import { folderDepthProblems } from "#source/checks/depth-rules.ts";
import { fileExtensionProblems } from "#source/checks/file-extension-rules.ts";
import { filenameProblems } from "#source/checks/filename-rules.ts";
import { hexColorProblems } from "#source/checks/hex-color-rules.ts";
import { importCycleProblems, relativeImportProblems } from "#source/checks/import-rules.ts";
import { languageProblems } from "#source/checks/language-rules.ts";
import { lineEndingProblems } from "#source/checks/line-ending-rules.ts";
import { reducedMotionProblems } from "#source/checks/motion-rules.ts";
import { packageProblems } from "#source/checks/package-rules.ts";
import { svgProblems } from "#source/checks/svg-rules.ts";
import { workflowProblems } from "#source/checks/workflow-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

const abbreviatedButton = ["b", "tn"].join("");
const abbreviatedStart = ["in", "it"].join("");
const extensionTest = ['.endsWith(".', 'css")'].join("");
const forcedClick = ["click({ for", "ce: true })"].join("");
const interpolation = ["$", "{'colour'}"].join("");
const syntheticEvent = ["dispatch", "Event(new Event('x'))"].join("");

test("names are written in full", () => {
  const text = [
    `const ${abbreviatedButton}Label = 1;`,
    `const ${abbreviatedButton}Label = 2;`,
    `${abbreviatedStart}Snow();`,
    "const initial = new RequestInit();",
    "const image = '<img src=\"/a.png\">' + 'img';",
    "const link = 'https://example.com/msg';",
    "const color = '#c0ffee1a';",
    "",
  ].join("\n");
  expect(abbreviationProblems("labels.ts", text)).toEqual([
    `labels.ts uses the abbreviation ${abbreviatedButton}`,
    `labels.ts uses the abbreviation ${abbreviatedStart}`,
  ]);
  expect(abbreviationProblems("source/copy.ts", text)).toEqual([]);
  expect(abbreviationProblems("notes.md", text)).toEqual([]);
});

test("a check uses the file kind helpers instead of a raw extension test", () => {
  expect(fileExtensionProblems("/repository/source/checks/sample.ts", extensionTest)).toEqual([
    `/repository/source/checks/sample.ts uses a raw extension test ${extensionTest}, use a helper from file-kinds.ts`,
  ]);
  expect(fileExtensionProblems("/repository/scripts/run.ts", extensionTest)).toEqual([
    `/repository/scripts/run.ts uses a raw extension test ${extensionTest}, use a helper from file-kinds.ts`,
  ]);
  expect(fileExtensionProblems("/repository/source/checks/file-kinds.ts", extensionTest)).toEqual(
    [],
  );
  expect(fileExtensionProblems("/repository/src/page.ts", extensionTest)).toEqual([]);
});

test("files and folders stay shallow and English outside the routes", () => {
  const root = "/repository";
  const filePaths = [
    "/repository/src/components/cards/gift/Card.astro",
    "/repository/src/components/cards/gift/large/Card.astro",
    "/repository/vendor/a/b/c/d/e.ts",
    "/repository/src/pages/lista-de-presentes.astro",
    "/repository/src/components/lista-de-presentes.astro",
    "/repository/public/gift-list.svg",
  ];
  expect(folderDepthProblems(root, filePaths)).toEqual([
    "src/components/cards/gift/large/Card.astro is nested more than 3 folders deep",
  ]);
  expect(filenameProblems(root, filePaths)).toEqual([
    "src/components/lista-de-presentes.astro must name the component in PascalCase",
    "src/components/lista-de-presentes.astro must name the file in English",
  ]);
});

test("components are PascalCase and every other file is kebab-case", () => {
  const root = "/repository";
  const filePaths = [
    "/repository/src/components/GiftCard.astro",
    "/repository/src/components/gift-card.astro",
    "/repository/src/components/cards/GiftCard.astro",
    "/repository/src/components/Cards/GiftCard.astro",
    "/repository/src/layouts/Base.astro",
    "/repository/src/sections/Hero.astro",
    "/repository/src/sections/final-call.astro",
    "/repository/src/pages/index.astro",
    "/repository/src/pages/404.astro",
    "/repository/src/pages/presentes/[slug].astro",
    "/repository/src/pages/blog/[...caminho].astro",
    "/repository/src/pages/Presentes.astro",
    "/repository/src/scripts/snow-fall.ts",
    "/repository/src/scripts/snowFall.ts",
    "/repository/src/styles/GiftCard.css",
    "/repository/public/open-graph.png",
    "/repository/public/.well-known/security.txt",
    "/repository/source/checks/file-kinds.ts",
    "/repository/tests/file_rules.test.ts",
    "/repository/.github/CODEOWNERS",
    "/repository/README.md",
  ];
  expect(filenameProblems(root, filePaths)).toEqual([
    "src/components/gift-card.astro must name the component in PascalCase",
    "src/components/Cards/GiftCard.astro must use kebab-case folder names",
    "src/sections/final-call.astro must name the component in PascalCase",
    "src/pages/Presentes.astro must use kebab-case",
    "src/scripts/snowFall.ts must use kebab-case",
    "src/styles/GiftCard.css must use kebab-case",
    "tests/file_rules.test.ts must use kebab-case",
  ]);
});

test("dependencies are pinned to exact versions", () => {
  const manifest = JSON.stringify({
    dependencies: { astro: "7.4.14", "left-pad": "^1.3.0" },
    devDependencies: { oxlint: "1.96.0", prerelease: "2.0.0-beta.1", vitest: "~5.1.2" },
    optionalDependencies: { sharp: "latest" },
    peerDependencies: { typescript: ">=5" },
  });
  expect(packageProblems("package.json", manifest)).toEqual([
    "package.json must pin left-pad to an exact version",
    "package.json must pin vitest to an exact version",
    "package.json must pin sharp to an exact version",
  ]);
  expect(packageProblems("package.json", "{")).toEqual(["package.json is not valid JSON"]);
  expect(packageProblems("package.json", "[]")).toEqual(["package.json is not valid JSON"]);
  expect(packageProblems("tsconfig.json", manifest)).toEqual([]);
});

test("styles that animate respect reduced motion", () => {
  const animated = ".snow { animation: fall 2s; }\n";
  expect(reducedMotionProblems([animated])).toEqual([
    "styles animate without a prefers-reduced-motion: reduce rule",
  ]);
  const reduced = "@media (prefers-reduced-motion: reduce) { .snow { animation: none; } }\n";
  expect(reducedMotionProblems([animated, reduced])).toEqual([]);
  expect(reducedMotionProblems([".snow { transition: none; animation-name: none; }\n"])).toEqual(
    [],
  );
  expect(reducedMotionProblems([".card { content: 'transition: 1s'; }\n"])).toEqual([]);
});

test("a public svg is a single svg document", () => {
  expect(svgProblems("/repository", "/repository/public/star.svg", "<svg></svg>\n")).toEqual([]);
  expect(svgProblems("/repository", "/repository/public/star.svg", "<g></g>")).toEqual([
    "public/star.svg must contain an <svg> root element",
  ]);
  expect(svgProblems("/repository", "/repository/public/star.svg", "<svg></svg><g>")).toEqual([
    "public/star.svg must end with a closing </svg> tag",
  ]);
  expect(
    svgProblems("/repository", "/repository/public/star.svg", "<svg><!-- x --></svg>"),
  ).toEqual(["public/star.svg has a comment"]);
  expect(svgProblems("/repository", "/repository/src/star.svg", "<g></g>")).toEqual([]);
});

test("a pull request workflow skips drafts and cancels older runs", () => {
  const valid = [
    "on:",
    "  pull_request:",
    "    types:",
    "      - opened",
    "      - synchronize",
    "      - reopened",
    "      - ready_for_review",
    "concurrency:",
    "  cancel-in-progress: true",
    "jobs:",
    "  check:",
    "    if: github.event.pull_request.draft == false",
    "",
  ].join("\n");
  expect(workflowProblems("ci.yml", valid)).toEqual([]);
  const invalid = [
    "on:",
    "  pull_request:",
    "    types:",
    "      - opened",
    "jobs:",
    "  check:",
    "    runs-on: ubuntu-latest",
    "",
  ].join("\n");
  expect(workflowProblems("ci.yml", invalid)).toEqual([
    "ci.yml pull_request trigger is missing ready_for_review",
    "ci.yml pull_request trigger is missing reopened",
    "ci.yml pull_request trigger is missing synchronize",
    "ci.yml does not cancel the older run",
    "ci.yml job check runs on a draft pull request",
  ]);
  expect(workflowProblems("ci.yml", "on:\n  push:\n")).toEqual([]);
  expect(workflowProblems("notes.md", invalid)).toEqual([]);
});

test("text files use lf and end with a newline", () => {
  expect(lineEndingProblems("a.ts", "const a = 1;\n")).toEqual([]);
  expect(lineEndingProblems("a.ts", "const a = 1;\r\nconst b = 2;")).toEqual([
    "a.ts must use lf line endings",
    "a.ts must end with a newline",
  ]);
  expect(lineEndingProblems("a.ts", "")).toEqual([]);
  expect(lineEndingProblems("a.png", "binary")).toEqual([]);
});

test("a hex color lives in a style sheet", () => {
  const root = "/repository";
  const sourceTexts = [
    { filePath: "/repository/source/theme.ts", text: "const gold = '#ffd700';\n" },
    {
      filePath: "/repository/src/layouts/Base.astro",
      text: '<meta content="#b22222" name="theme-color">\n<input type="color" value="#ffffff">\n<p data-tint="#123456"></p>\n',
    },
    { filePath: "/repository/src/styles/main.css", text: ":root { --gold: #ffd700; }\n" },
    { filePath: "/repository/tests/theme.test.ts", text: "const gold = '#ffd700';\n" },
  ];
  expect(hexColorProblems(root, sourceTexts)).toEqual([
    "source/theme.ts:1 must not use a hex color literal, define a CSS custom property and read it with var()",
    "src/layouts/Base.astro:3 must not use a hex color literal, define a CSS custom property and read it with var()",
  ]);
});

test("browser tests drive the page like a person", () => {
  const text = [
    `await page.getByRole('button').${forcedClick};`,
    `await page.getByRole('button').${syntheticEvent};`,
    "await page.locator('.card').click();",
    "await page.getByRole('main').evaluate((element) => element.scrollWidth);",
    "await page.getByRole('main').evaluate((element) => element.click());",
    "",
  ].join("\n");
  expect(browserTestProblems("tests/browser/home.spec.ts", text)).toEqual([
    "tests/browser/home.spec.ts forces a pointer action",
    "tests/browser/home.spec.ts dispatches a synthetic event",
    "tests/browser/home.spec.ts uses a class or id locator",
    "tests/browser/home.spec.ts uses evaluate for an action",
  ]);
  const named = [
    "function readWidth(element) { return { width: element.scrollWidth }; }",
    "await page.getByRole('main').evaluate(readWidth);",
    "await page.getByRole('main').evaluate(helpers.missing, 1);",
    "",
  ].join("\n");
  expect(browserTestProblems("tests/browser/layout.spec.ts", named)).toEqual([
    "tests/browser/layout.spec.ts uses evaluate for an action",
  ]);
  const read =
    "await page.getByRole('main').evaluate(readWidth);\nfunction readWidth(element) { return element.clientWidth; }\n";
  expect(browserTestProblems("tests/browser/read.spec.ts", read)).toEqual([]);
  expect(browserTestProblems("tests/unit.test.ts", text)).toEqual([]);
});

test("code and docs are American English outside the copy file", () => {
  const portuguese = "const botao = 1;\n";
  expect(languageProblems("source/button.ts", portuguese)).toEqual([
    "source/button.ts uses the Portuguese word botao",
  ]);
  expect(languageProblems("source/button.ts", "const posição = 1;\n")).toEqual([
    "source/button.ts uses Portuguese outside source/copy.ts",
  ]);
  expect(languageProblems("source/copy.ts", "const posição = 1;\n")).toEqual([]);
  const stringsAndComments = [
    "const label = 'colour botão';",
    "const pattern = /colour/u;",
    `const template = \`${interpolation} text\`;`,
    ["test('keeps the behav", "iour', () => {});"].join(""),
    "const ratio = total / count / 2;",
    "",
  ].join("\n");
  expect(languageProblems("source/label.ts", stringsAndComments)).toEqual([
    "source/label.ts uses the British spelling behaviour",
  ]);
  const markdown = "# Notes\n\nUse `colour` in code. The grey box.\n\n```\nbotão\n```\n";
  expect(languageProblems("docs/notes.md", markdown)).toEqual([
    "docs/notes.md uses the British spelling grey",
  ]);
  expect(languageProblems("data.json", portuguese)).toEqual([]);
});

test("imports use package subpaths and do not form a cycle", () => {
  expect(relativeImportProblems("a.ts", ['import { b } from "', './b.ts";\n'].join(""))).toEqual([
    "a.ts uses a relative import ./b.ts",
  ]);
  expect(relativeImportProblems("a.css", ['@import "', '../base.css";\n'].join(""))).toEqual([
    "a.css uses a relative import ../base.css",
  ]);
  expect(relativeImportProblems("a.ts", 'import { b } from "#source/b.ts";\n')).toEqual([]);
  const root = writeTree({
    "package.json": JSON.stringify({ imports: { "#source/*": "./source/*" } }),
    "source/a.ts": 'import { b } from "#source/b.ts";\nimport { c } from "#source/missing.ts";\n',
    "source/b.ts": 'import { a } from "#source/a.ts";\nimport x from "#other/x.ts";\n',
    "source/c.ts": 'import { a } from "#source/a.ts";\n',
    "tests/d.ts": 'import { a } from "#source/a.ts";\n',
  });
  const sourceTexts = ["source/a.ts", "source/b.ts", "source/c.ts", "tests/d.ts"].map((path) => ({
    filePath: join(root, path),
    text: "",
  }));
  expect(importCycleProblems(root, sourceTexts)).toEqual([]);
  const withTexts = [
    { filePath: join(root, "source/a.ts"), text: 'import { b } from "#source/b.ts";\n' },
    { filePath: join(root, "source/b.ts"), text: 'import { a } from "#source/a.ts";\n' },
    { filePath: join(root, "source/c.ts"), text: 'import { a } from "#source/a.ts";\n' },
  ];
  expect(importCycleProblems(root, withTexts)).toEqual([
    "import cycle: source/a.ts -> source/b.ts -> source/a.ts",
  ]);
  expect(importCycleProblems(writeTree({ "a.ts": "" }), withTexts)).toEqual([]);
  expect(importCycleProblems(writeTree({ "package.json": "{}" }), withTexts)).toEqual([]);
});
