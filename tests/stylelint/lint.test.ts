import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { lintStyleCode, lintStyleFiles, styleReportExitCode } from "#source/stylelint/lint.ts";
import { repositoryRoot } from "#tests/repository-root.ts";

const REPOSITORY_LINT_TIMEOUT_IN_MILLISECONDS = 60_000;

afterEach(() => {
  vi.restoreAllMocks();
});

test(
  "the site styles pass the strict Stylelint configuration",
  async () => {
    const { errored, report } = await lintStyleFiles(repositoryRoot());
    expect(report.trim()).toBe("");
    expect(errored).toBe(false);
  },
  REPOSITORY_LINT_TIMEOUT_IN_MILLISECONDS,
);

test("a failed lint prints its report and exits with an error", async () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const result = await lintStyleCode(
    repositoryRoot(),
    ".card {\n  color: red;\n}\n",
    join(repositoryRoot(), "src/styles/card.css"),
  );
  expect(styleReportExitCode(result)).toBe(1);
  expect(write).toHaveBeenCalledWith(result.report);
});

test("a clean lint exits without an error", async () => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const result = await lintStyleCode(
    repositoryRoot(),
    ".card {\n  color: var(--text);\n}\n",
    join(repositoryRoot(), "src/styles/card.css"),
  );
  expect(styleReportExitCode(result)).toBe(0);
});
