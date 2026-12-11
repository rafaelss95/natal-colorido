import { blankedStrings, withoutComments } from "#source/checks/css-text.ts";

const declarationPattern = /(?:^|[;{\s])(margin(?:-[a-z]+)*)\s*:\s*([^;}]+)/gu;
const resetFileSuffix = "src/styles/reset.css";

export function marginProblems(filePath: string, style: string): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const [, name = "", value = ""] of withoutComments(blankedStrings(style)).matchAll(
    declarationPattern,
  )) {
    if (isAllowedMargin(filePath, name, value.trim())) {
      continue;
    }
    problems.push(
      `${filePath} sets ${name}, space items with gap and center with margin-inline: auto`,
    );
  }
  return problems;
}

function isAllowedMargin(filePath: string, name: string, value: string): boolean {
  if (name === "margin-inline" && value === "auto") {
    return true;
  }
  return filePath.endsWith(resetFileSuffix) && name === "margin" && value === "0";
}
