import { execFileSync } from "node:child_process";
import { isConventionalCommitSubject } from "#source/checks/commit-type.ts";

const commitRangeBase = "origin/main";

export function commandOutputFromError(error: unknown): CommandOutput {
  if (typeof error !== "object" || error == null) {
    return { standardOutput: "", status: 1 };
  }
  const status = ownField(error, "status");
  const standardOutput = ownField(error, "stdout");
  return {
    standardOutput: typeof standardOutput === "string" ? standardOutput : "",
    status: typeof status === "number" ? status : 1,
  };
}

export function commitLogCommand(): ReadonlyArray<string> {
  return ["git", "log", "--no-merges", "--format=%s", `${commitRangeBase}..HEAD`];
}

export function commitRangeProblems(runner: CommandRunner): ReadonlyArray<string> {
  const result = runner(commitLogCommand());
  if (result.status !== 0) {
    return [`Could not read commits from ${commitRangeBase} to HEAD.`];
  }
  const invalidSubjects: string[] = [];
  for (const line of result.standardOutput.split("\n")) {
    const subject = line.trim();
    if (subject.length > 0 && !isConventionalCommitSubject(subject)) {
      invalidSubjects.push(subject);
    }
  }
  if (invalidSubjects.length === 0) {
    return [];
  }
  return [["Commits that are not Conventional Commits:"], invalidSubjects].flat();
}

export function gitCommandRunner(command: ReadonlyArray<string>): CommandOutput {
  const [file, ...commandArguments] = command;
  if (file == null) {
    return { standardOutput: "", status: 1 };
  }
  try {
    const standardOutput = execFileSync(file, commandArguments, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { standardOutput, status: 0 };
  } catch (error: unknown) {
    return commandOutputFromError(error);
  }
}

function ownField(value: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  const field: unknown = descriptor?.value;
  return field;
}

export type CommandOutput = {
  standardOutput: string;
  status: number;
};

export type CommandRunner = (command: ReadonlyArray<string>) => CommandOutput;
