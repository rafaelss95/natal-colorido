import { join } from "node:path";
import { expect, test } from "vitest";
import { importCycleProblems, relativeImportProblems } from "#source/checks/import-rules.ts";
import { writeTree } from "#tests/temporary-files.ts";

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
