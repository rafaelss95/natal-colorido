import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SourceText } from '#source/checks/files';
import { isAstroFile, relativePath } from '#source/checks/file-kinds';

const LONG_COMPONENTS_END = '<!-- /sort:long-components -->';
const LONG_COMPONENTS_PATH = 'docs/lint-exceptions.md';
const LONG_COMPONENTS_START = '<!-- sort:long-components -->';
const listedComponentPattern = /^- `([^`]+)`$/gmu;
const maximumComponentLineCount = 400;

export function componentLengthProblems(
  root: string,
  sourceTexts: ReadonlyArray<SourceText>,
): ReadonlyArray<string> {
  const exceptionsPath = join(root, LONG_COMPONENTS_PATH);
  const exceptionsText = existsSync(exceptionsPath) ? readFileSync(exceptionsPath, 'utf8') : '';
  const listedPaths = new Set(listedComponentPaths(exceptionsText));
  const componentPaths = new Set<string>();
  const problems: string[] = [];
  for (const { filePath, text } of sourceTexts) {
    if (!isAstroFile(filePath)) {
      continue;
    }
    const path = relativePath(root, filePath);
    const lineCount = countedLines(text);
    const isListed = listedPaths.has(path);
    componentPaths.add(path);
    if (lineCount > maximumComponentLineCount && !isListed) {
      problems.push(
        `${path} has ${String(lineCount)} lines, more than ${String(maximumComponentLineCount)}`,
      );
    }
    if (lineCount <= maximumComponentLineCount && isListed) {
      problems.push(
        `${path} fits in ${String(maximumComponentLineCount)} lines, so remove it from ${LONG_COMPONENTS_PATH}`,
      );
    }
  }
  for (const path of listedPaths) {
    if (componentPaths.has(path)) {
      continue;
    }
    problems.push(`${LONG_COMPONENTS_PATH} lists ${path}, which is not an Astro component`);
  }
  return problems;
}

function countedLines(text: string): number {
  const lines = text.split('\n');
  return text.endsWith('\n') ? lines.length - 1 : lines.length;
}

function listedComponentPaths(exceptionsText: string): ReadonlyArray<string> {
  const start = exceptionsText.indexOf(LONG_COMPONENTS_START);
  const end = exceptionsText.indexOf(LONG_COMPONENTS_END);
  if (start === -1 || end < start) {
    return [];
  }
  const section = exceptionsText.slice(start, end);
  return Array.from(section.matchAll(listedComponentPattern), ([, path = '']) => path);
}
