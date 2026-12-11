import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { commitTypeTokens, isConventionalCommitSubject } from "#source/checks/commit-type.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

test("a conventional subject is accepted", () => {
  expect(isConventionalCommitSubject("feat: add the snow globe")).toBe(true);
  expect(isConventionalCommitSubject("fix(header)!: keep the menu on one row")).toBe(true);
  expect(isConventionalCommitSubject("ci: run checks")).toBe(true);
});

test("a subject without an allowed type is rejected", () => {
  expect(isConventionalCommitSubject("chore: tidy")).toBe(false);
  expect(isConventionalCommitSubject("feat:missing space")).toBe(false);
  expect(isConventionalCommitSubject("Add the snow globe")).toBe(false);
});

test("the coding standards list every commit type", () => {
  const standards = readFileSync(join(repositoryRoot(), "docs/coding-standards.md"), "utf8");
  expect(commitTypeList(standards)).toEqual(commitTypeTokens().toSorted());
});

const LIST_MARKER_LENGTH = 2;

function commitTypeList(text: string): ReadonlyArray<string> {
  const start = text.indexOf("<!-- sort:commit-types -->");
  const end = text.indexOf("<!-- /sort:commit-types -->");
  const items: string[] = [];
  for (const line of text.slice(start, end).split("\n")) {
    if (!line.startsWith("- ")) {
      continue;
    }
    items.push(line.slice(LIST_MARKER_LENGTH).trim());
  }
  return items;
}
