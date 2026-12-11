import { expect, test, vi } from "vitest";
import { formatList } from "#source/checks/format-list.ts";
import { reportProblems } from "#source/checks/report.ts";

test("report stays quiet when there is nothing to report", () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  expect(reportProblems([])).toBe(0);
  expect(write).not.toHaveBeenCalled();
  write.mockRestore();
});

test("report writes each problem on its own line", () => {
  const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  expect(reportProblems(["one", "two"])).toBe(1);
  expect(write).toHaveBeenCalledWith("one\ntwo\n");
  write.mockRestore();
});

test("format list joins values in prose", () => {
  expect(formatList([])).toBe("");
  expect(formatList(["is"])).toBe("is");
  expect(formatList(["has", "is"])).toBe("has or is");
  expect(formatList(["can", "has", "is"])).toBe("can, has, or is");
});
