import { expect, test } from "vitest";
import { controlFlowProblems } from "#source/checks/control-flow-rules.ts";
import { parsedSource } from "#source/checks/syntax-tree.ts";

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
