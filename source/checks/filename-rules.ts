import { relativePath } from "#source/checks/file-kinds.ts";

const checkedRootNames = new Set<string>(["public", "src"]);
const portuguesePrepositionPattern = /[-_](?:da|das|de|do|dos|para)[-_.]/iu;

export function filenameProblems(
  root: string,
  filePaths: ReadonlyArray<string>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const filePath of filePaths) {
    const path = relativePath(root, filePath);
    const segments = path.split("/");
    const [rootName = ""] = segments;
    const baseName = segments.at(-1) ?? path;
    if (checkedRootNames.has(rootName) && portuguesePrepositionPattern.test(baseName)) {
      problems.push(`${path} must name the file in English`);
    }
  }
  return problems;
}
