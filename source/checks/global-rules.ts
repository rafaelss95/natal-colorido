import { isAstroFile } from '#source/checks/file-kinds.ts';

const approvedGlobalPrefixes = [':root', '[data-'] as const;
const globalOpening = ':global(';

export function globalProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (!isAstroFile(filePath)) {
    return [];
  }
  const problems: string[] = [];
  for (
    let start = text.indexOf(globalOpening);
    start !== -1;
    start = text.indexOf(globalOpening, start + 1)
  ) {
    const lineNumber = text.slice(0, start).split('\n').length;
    const selectorStart = start + globalOpening.length;
    const end = closingParenthesisIndex(text, selectorStart);
    if (end == null) {
      problems.push(`${filePath}:${String(lineNumber)} malformed :global escape`);
      break;
    }
    const selector = text.slice(selectorStart, end).trim();
    if (!approvedGlobalPrefixes.some((prefix) => selector.startsWith(prefix))) {
      problems.push(`${filePath}:${String(lineNumber)} :global is not approved for ${selector}`);
    }
  }
  return problems;
}

function closingParenthesisIndex(text: string, start: number): number | null {
  let depth = 1;
  for (let index = start; index < text.length; index += 1) {
    switch (text.charAt(index)) {
      case '(': {
        depth += 1;
        break;
      }
      case ')': {
        depth -= 1;
        break;
      }
    }
    if (depth === 0) {
      return index;
    }
  }
  return null;
}
