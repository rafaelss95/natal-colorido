import type { SourceText } from '#source/checks/files.ts';
import { isAstroFile, isTypeScriptSourceFile, relativePath } from '#source/checks/file-kinds.ts';

const allowedHexLinePatterns = [/name="theme-color"/u, /type="color"/u] as const;
const checkedRootNames = new Set<string>(['source', 'src']);
const drawingDataFolder = 'src/assets/game/';
const hexColorPattern = /#[0-9a-f]{3,8}\b/iu;

export function hexColorProblems(
  root: string,
  sourceTexts: ReadonlyArray<SourceText>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const { filePath, text } of sourceTexts) {
    const path = relativePath(root, filePath);
    if (!isHexCheckedFile(path)) {
      continue;
    }
    for (const [lineIndex, line] of text.split('\n').entries()) {
      if (!hexColorPattern.test(line) || isAllowedHexLine(path, line)) {
        continue;
      }
      problems.push(
        `${path}:${String(lineIndex + 1)} must not use a hex color literal, define a CSS custom property and read it with var()`,
      );
    }
  }
  return problems;
}

function isAllowedHexLine(path: string, line: string): boolean {
  return isAstroFile(path) && allowedHexLinePatterns.some((pattern) => pattern.test(line));
}

function isHexCheckedFile(path: string): boolean {
  const [rootName = ''] = path.split('/');
  if (!checkedRootNames.has(rootName) || path.startsWith(drawingDataFolder)) {
    return false;
  }
  return isTypeScriptSourceFile(path) || isAstroFile(path);
}
