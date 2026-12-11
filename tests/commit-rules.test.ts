import { expect, test } from "vitest";
import type { CommandOutput, CommandRunner } from "#source/checks/commit-range.ts";
import { commitMessageProblems } from "#source/checks/commit-message.ts";
import {
  commandOutputFromError,
  commitLogCommand,
  commitRangeProblems,
  gitCommandRunner,
} from "#source/checks/commit-range.ts";
import { commitTypeTokens, isConventionalCommitSubject } from "#source/checks/commit-type.ts";

const FAILED_PROCESS_STATUS = 2;
const PARENT_PROCESS_STATUS = 3;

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

test("the commit message check reads the first line", () => {
  expect(commitMessageProblems("docs: explain the checks\n\nBody text")).toEqual([]);
  expect(commitMessageProblems("wip\n")).toEqual([
    "Commit subject must be a Conventional Commit.",
    `Allowed types: ${commitTypeTokens().join(", ")}`,
    "Got: wip",
  ]);
});

test("the commit range accepts an empty log and reports invalid subjects", () => {
  expect(commitRangeProblems(runner({ standardOutput: "\n", status: 0 }))).toEqual([]);
  expect(
    commitRangeProblems(
      runner({ standardOutput: "feat: add a change\nchore: tidy\nwip: tidy\n", status: 0 }),
    ),
  ).toEqual(["Commits that are not Conventional Commits:", "chore: tidy", "wip: tidy"]);
});

test("the commit range reports a failed git read", () => {
  expect(commitRangeProblems(runner({ standardOutput: "", status: 1 }))).toEqual([
    "Could not read commits from origin/main to HEAD.",
  ]);
});

test("the commit range reads the log after origin main", () => {
  const calls: ReadonlyArray<string>[] = [];
  const recording: CommandRunner = (command) => {
    calls.push(command);
    return { standardOutput: "", status: 0 };
  };
  expect(commitRangeProblems(recording)).toEqual([]);
  expect(calls).toEqual([commitLogCommand()]);
  expect(commitLogCommand()).toEqual([
    "git",
    "log",
    "--no-merges",
    "--format=%s",
    "origin/main..HEAD",
  ]);
});

test("a command failure is read without treating it as success", () => {
  expect(commandOutputFromError("missing")).toEqual({ standardOutput: "", status: 1 });
  expect(commandOutputFromError(null)).toEqual({ standardOutput: "", status: 1 });
  expect(commandOutputFromError({})).toEqual({ standardOutput: "", status: 1 });
  expect(commandOutputFromError({ status: FAILED_PROCESS_STATUS, stdout: "partial" })).toEqual({
    standardOutput: "partial",
    status: FAILED_PROCESS_STATUS,
  });
  const parent = { status: PARENT_PROCESS_STATUS, stdout: "inherited" };
  const child: object = Object.create(parent);
  expect(commandOutputFromError(child)).toEqual({ standardOutput: "", status: 1 });
});

test("the git runner reports its exit status", () => {
  expect(gitCommandRunner([]).status).toBe(1);
  expect(gitCommandRunner(["git", "--version"]).status).toBe(0);
  expect(gitCommandRunner(["git", "log", "missing-reference"]).status).not.toBe(0);
});

function runner(output: CommandOutput): CommandRunner {
  return () => output;
}
