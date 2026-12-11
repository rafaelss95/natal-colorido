import typescript from "typescript";
import { expect, test } from "vitest";
import {
  blankLineAfterImportProblems,
  blankLineBetweenMemberProblems,
  blankLineInsideFunctionProblems,
  formatterBlankLineProblems,
  stripBlankLinesInsideFunctions,
} from "#source/checks/blank-line-rules.ts";
import { booleanPrefixProblems } from "#source/checks/boolean-prefix-rules.ts";
import { controlFlowProblems } from "#source/checks/control-flow-rules.ts";
import { polarityScriptProblems, polarityStyleProblems } from "#source/checks/polarity-rules.ts";
import { quantityNameProblems } from "#source/checks/quantity-rules.ts";
import { parsedSource } from "#source/checks/syntax-tree.ts";
import { typescriptProblems } from "#source/checks/typescript-rules.ts";
import { constGapProblems, valueProblems } from "#source/checks/value-rules.ts";

test("a boolean needs a can, has, is, or should prefix", () => {
  const source = parsedSource(
    "flags.ts",
    [
      "const isOpen = true;",
      "const open = false;",
      "let visible: boolean;",
      "let count: number;",
      "function toggle(shouldAnimate: boolean, animate = true, label = 'menu') {}",
      "",
    ].join("\n"),
  );
  expect(booleanPrefixProblems("flags.ts", source)).toEqual([
    "flags.ts names the boolean open without one of the prefixes can, has, is, or should",
    "flags.ts names the boolean visible without one of the prefixes can, has, is, or should",
    "flags.ts names the boolean animate without one of the prefixes can, has, is, or should",
  ]);
});

test("a numeric constant names its concept and its unit", () => {
  const source = parsedSource(
    "quantities.ts",
    [
      "const three = 3;",
      "const value2 = 2;",
      "const numberOfSnowflakes = 9;",
      "const FADE_DURATION_IN_MILLISECONDS = 200;",
      "const fadeDelay = 100;",
      "const STAR_SIZE_IN_REM = 2;",
      "const starWidth = 4;",
      "const GLOW_DURATION_IN_PIXELS = 4;",
      "const snowflakeCount = -5;",
      "let changing = 4;",
      "const label = 'four';",
      "",
    ].join("\n"),
  );
  expect(quantityNameProblems("quantities.ts", source)).toEqual([
    "quantities.ts names the quantity three after its value",
    "quantities.ts names the quantity value2 after its value",
    "quantities.ts names the quantity numberOfSnowflakes after its value",
    "quantities.ts quantity fadeDelay does not name its time unit",
    "quantities.ts quantity starWidth does not name its unit",
    "quantities.ts quantity GLOW_DURATION_IN_PIXELS does not name its time unit",
  ]);
});

test("a name stays positive", () => {
  const source = parsedSource(
    "polarity.ts",
    [
      "const isHidden = false;",
      "const isNotVisible = true;",
      "const unseenCount = 0;",
      "const disallowed = [];",
      "const notFoundPage = 'page';",
      "const nodes = [];",
      "const options = { 'nonEmpty': 1, unknown: 2 };",
      "expect(value).not.toBe(1);",
      "copy.text.noResults;",
      "",
    ].join("\n"),
  );
  expect(polarityScriptProblems("polarity.ts", source)).toEqual([
    "polarity.ts uses the negative name isNotVisible",
    "polarity.ts uses the negative name unseenCount",
    "polarity.ts uses the negative name disallowed",
    "polarity.ts uses the negative name nonEmpty",
  ]);
  expect(polarityScriptProblems("source/copy.ts", source)).toEqual([]);
});

test("a class name stays positive", () => {
  const style = ".card-hidden {}\n.no-snow {}\n.aria-disabled {}\n";
  expect(polarityStyleProblems("style.css", style)).toEqual([
    "style.css uses the negative name no-snow",
  ]);
  const markup = '<div class="card   unselected-card"></div>\n';
  expect(polarityStyleProblems("page.astro", markup)).toEqual([
    "page.astro uses the negative name unselected-card",
  ]);
});

test("equality on one value is a switch and exclusive tests use else if", () => {
  const source = parsedSource(
    "flow.ts",
    [
      "function pick(kind: string, other: string) {",
      "  if (!kind) {",
      "    return 0;",
      "  }",
      "  if (kind === 'star') {",
      "    other = 'a';",
      "  } else if (kind === 'tree') {",
      "    other = 'b';",
      "  } else {",
      "    other = 'c';",
      "  }",
      "  if (kind === 'bell') {",
      "    other = 'd';",
      "  }",
      "  if ('gift' === kind) {",
      "    other = 'e';",
      "  }",
      "  if (!(kind && other)) {",
      "    other = 'f';",
      "  }",
      "  if (kind === other) {",
      "    other = 'g';",
      "  } else if (kind === 'star') {",
      "    other = 'h';",
      "  }",
      "  return other;",
      "}",
      "",
    ].join("\n"),
  );
  expect(controlFlowProblems("flow.ts", source)).toEqual([
    "flow.ts compares kind with separate if statements",
    "flow.ts compares kind with if instead of switch",
    "flow.ts negates a logical group instead of negating each condition",
  ]);
});

test("guards before exclusive tests are allowed", () => {
  const source = parsedSource(
    "guards.ts",
    [
      "function pick(kind: string) {",
      "  if (kind === 'star') {",
      "    return 1;",
      "  }",
      "  if (kind === 'tree') {",
      "    return 0;",
      "  }",
      "  return -1;",
      "}",
      "",
    ].join("\n"),
  );
  expect(controlFlowProblems("guards.ts", source)).toEqual([]);
});

test("absent values are null and object types are named", () => {
  const source = parsedSource(
    "values.ts",
    [
      "function read(): string | null {",
      "  return undefined;",
      "}",
      "let current = undefined;",
      "current = undefined;",
      "const record = { value: undefined };",
      "function inline(options: { name: string }) {}",
      "type Named = { name: string };",
      "if (current === undefined) {}",
      "if (undefined !== current) {}",
      "if (current == null) {}",
      "",
    ].join("\n"),
  );
  expect(valueProblems("values.ts", source)).toEqual([
    "values.ts returns undefined where null is required",
    "values.ts assigns undefined where null is required",
    "values.ts assigns undefined where null is required",
    "values.ts assigns undefined where null is required",
    "values.ts uses an inline object type where a named type is required",
    "values.ts compares to undefined with a strict equality operator, use == null or != null instead",
    "values.ts compares to undefined with a strict equality operator, use == null or != null instead",
  ]);
});

test("consecutive const declarations have no blank line between them", () => {
  expect(constGapProblems("gap.ts", "const one = 1;\n\nconst other = 2;\n")).toEqual([
    "gap.ts has a blank line between const declarations",
  ]);
  expect(
    constGapProblems("gap.ts", "const one = 1;\nconst other = 2;\n\nfunction run() {}\n"),
  ).toEqual([]);
  expect(constGapProblems("gap.ts", "let one = 1;\n\nconst other = 2;\n")).toEqual([]);
});

test("typescript uses types, enums, and no comments", () => {
  const source = parsedSource(
    "shapes.tsx",
    [
      "interface Shape { name: string }",
      "type Kind = 'star' | 'tree';",
      "type Mixed = string | null;",
      "enum Color { red = 'red', GREEN = 'green' }",
      "const view = <p style={{}} title='Hello' alt={label}>Merry</p>;",
      "const empty = <p title=''>{label}</p>;",
      "",
    ].join("\n"),
  );
  expect(typescriptProblems("shapes.tsx", source)).toEqual([
    "shapes.tsx uses an interface where a type is required",
    "shapes.tsx uses a literal union where an enum is required",
    "shapes.tsx uses a lowercase enum member red",
    "shapes.tsx uses an inline style",
    "shapes.tsx has visible text outside source/copy.ts",
    "shapes.tsx has visible text outside source/copy.ts",
  ]);
  const copy = parsedSource(
    "source/copy.ts",
    "const view = <p title='Natal'>Feliz Natal</p>;\n",
    typescript.ScriptKind.TSX,
  );
  expect(typescriptProblems("source/copy.ts", copy)).toEqual([]);
});

test("a comment anywhere in typescript fails", () => {
  const leading = parsedSource("leading.ts", ["/", "/ note", "\nconst one = 1;\n"].join(""));
  expect(typescriptProblems("leading.ts", leading)).toEqual(["leading.ts has a comment"]);
  const trailing = parsedSource("trailing.ts", ["const one = 1; /", "* note *", "/\n"].join(""));
  expect(typescriptProblems("trailing.ts", trailing)).toEqual(["trailing.ts has a comment"]);
});

test("a blank line after imports is required", () => {
  const missing = 'import { a } from "a";\nconst b = a;\n';
  expect(blankLineAfterImportProblems("module.ts", missing)).toEqual([
    "module.ts must keep a blank line after the import block",
  ]);
  const kept = '"use strict";\nimport { a } from "a";\n\nconst b = a;\n';
  expect(blankLineAfterImportProblems("module.ts", kept)).toEqual([]);
  expect(blankLineAfterImportProblems("module.ts", 'import { a } from "a";')).toEqual([]);
  expect(blankLineAfterImportProblems("notes.md", missing)).toEqual([]);
  const astro = `---\n${missing}---\n<p>{b}</p>\n<script>\n${missing}</script>\n`;
  expect(blankLineAfterImportProblems("page.astro", astro)).toEqual([
    "page.astro must keep a blank line after the import block",
    "page.astro must keep a blank line after the import block",
  ]);
});

test("a blank line separates top level functions and object methods", () => {
  const text = [
    "function one() {}",
    "function other() {}",
    "",
    "function third() {}",
    "const value = 1;",
    "function fourth() {}",
    "const object = {",
    "  first() {},",
    "  second() {},",
    "  third: 1,",
    "  fourth() {},",
    "};",
    "",
  ].join("\n");
  expect(blankLineBetweenMemberProblems("members.ts", text)).toEqual([
    "members.ts must keep a blank line between one and other",
    "members.ts must keep a blank line between object methods",
  ]);
});

test("a function body has no blank line and the formatter strips it", () => {
  const text = [
    "function wrap() {",
    "  const first = 1;",
    "",
    "  const inner = () => {",
    "",
    "    return `line",
    "",
    "line`;",
    "  };",
    "  return first;",
    "}",
    "",
  ].join("\n");
  expect(blankLineInsideFunctionProblems("wrap.ts", text)).toEqual([
    "wrap.ts has a blank line inside a function at line 3",
    "wrap.ts has a blank line inside a function at line 5",
  ]);
  const stripped = stripBlankLinesInsideFunctions("wrap.ts", text);
  expect(blankLineInsideFunctionProblems("wrap.ts", stripped)).toEqual([]);
  expect(stripped).toContain("return `line\n\nline`;");
  const astro = `---\n${text}---\n<script>\n${text}</script>\n`;
  expect(
    blankLineInsideFunctionProblems(
      "page.astro",
      stripBlankLinesInsideFunctions("page.astro", astro),
    ),
  ).toEqual([]);
  expect(stripBlankLinesInsideFunctions("notes.md", text)).toBe(text);
});

test("the package scripts strip blank lines in check mode", () => {
  const scripts = '{ "format:check": "tsx scripts/strip-function-blank-lines.ts --check" }';
  expect(formatterBlankLineProblems("package.json", scripts)).toEqual([]);
  expect(formatterBlankLineProblems("package.json", "{}")).toEqual([
    "package.json does not check blank lines inside functions",
  ]);
  expect(formatterBlankLineProblems("tsconfig.json", "{}")).toEqual([]);
});
