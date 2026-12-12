import typescript from 'typescript';
import type { ScriptSection } from '#source/checks/astro-sections.ts';
import { frontmatterSection, scriptSections } from '#source/checks/astro-sections.ts';
import { isAstroFile, isScriptFile, isTsxFile } from '#source/checks/file-kinds.ts';

export function parsedSource(
  filePath: string,
  text: string,
  kind: typescript.ScriptKind = scriptKindForPath(filePath),
): typescript.SourceFile {
  return typescript.createSourceFile(filePath, text, typescript.ScriptTarget.Latest, true, kind);
}

function scriptKindForPath(filePath: string): typescript.ScriptKind {
  return isTsxFile(filePath) ? typescript.ScriptKind.TSX : typescript.ScriptKind.TS;
}

export function scriptTexts(filePath: string, text: string): ReadonlyArray<ScriptSection> {
  if (isScriptFile(filePath)) {
    return [{ end: text.length, kind: scriptKindForPath(filePath), start: 0, text }];
  }
  if (!isAstroFile(filePath)) {
    return [];
  }
  const frontmatter = frontmatterSection(text);
  const scripts = scriptSections(text);
  return frontmatter == null ? scripts : [[frontmatter], scripts].flat();
}
