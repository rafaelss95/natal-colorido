import { join } from "node:path";
import { expect, test } from "vitest";
import { listFiles } from "#source/checks/files.ts";
import { writeTree } from "#tests/temporary-files.ts";

test("files are listed outside generated folders", () => {
  const root = writeTree({
    "a.txt": "a",
    "b.txt": "b",
    "coverage/skipped.txt": "skipped",
    "nested/c.txt": "c",
    "node_modules/skipped.txt": "skipped",
  });
  expect(listFiles(root)).toEqual([
    join(root, "a.txt"),
    join(root, "b.txt"),
    join(root, "nested", "c.txt"),
  ]);
});
