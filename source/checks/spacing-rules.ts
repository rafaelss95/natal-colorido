import { blankedStrings, withoutComments } from '#source/checks/css-text';

const declarationPattern =
  /(?:^|[;{\s])((?:row-|column-)?gap|padding(?:-[a-z]+)*|--[a-z-]+-(?:gap|pad))\s*:\s*([^;}]+)/gu;
const innermostGroupPattern = /\([^()]*\)/gu;
const lengthPattern = /(?<![\w.-])\d*\.?\d+(?:em|px|rem)\b/u;

export function spacingProblems(filePath: string, style: string): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const [, name = '', value = ''] of withoutComments(blankedStrings(style)).matchAll(
    declarationPattern,
  )) {
    if (!lengthPattern.test(topLevelValue(value))) {
      continue;
    }
    problems.push(
      `${filePath} sets ${name} with a length, use a spacing token such as var(--space-16)`,
    );
  }
  return problems;
}

function topLevelValue(value: string): string {
  let current = value;
  while (innermostGroupPattern.test(current)) {
    current = current.replaceAll(innermostGroupPattern, '');
  }
  return current;
}
