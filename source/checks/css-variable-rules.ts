import type { SourceText } from '#source/checks/files.ts';
import { isScriptFile } from '#source/checks/file-kinds.ts';
import { styleSources } from '#source/checks/style-sources.ts';

const runtimePropertyPattern = /setProperty\(\s*["'`](--[a-z0-9-]+)/giu;
const styleDeclarationPattern = /(?:@property\s+|^|[\s;{])(--[a-z0-9-]+)\s*(?::|\{)/giu;
const usagePattern = /var\(\s*(--[a-z0-9-]+)/giu;

export function cssVariableProblems(sourceTexts: ReadonlyArray<SourceText>): ReadonlyArray<string> {
  const styles = styleSources(sourceTexts);
  const declared = new Set<string>();
  for (const { text } of styles) {
    for (const [, name = ''] of text.matchAll(styleDeclarationPattern)) {
      declared.add(name.toLowerCase());
    }
  }
  for (const { filePath, text } of sourceTexts) {
    if (!isScriptFile(filePath)) {
      continue;
    }
    for (const [, name = ''] of text.matchAll(runtimePropertyPattern)) {
      declared.add(name.toLowerCase());
    }
  }
  const problems: string[] = [];
  for (const style of styles) {
    for (const match of style.text.matchAll(usagePattern)) {
      const [, name = ''] = match;
      if (declared.has(name.toLowerCase())) {
        continue;
      }
      const lineNumber = style.text.slice(0, match.index).split('\n').length;
      problems.push(
        `${style.filePath}:${String(lineNumber)} uses undefined CSS custom property ${name}`,
      );
    }
  }
  return problems;
}
