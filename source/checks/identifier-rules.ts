import type { SourceText } from '#source/checks/files.ts';
import { blankedStrings } from '#source/checks/css-text.ts';
import {
  isCssFile,
  isMarkupFile,
  isScriptWithCommonModuleFile,
} from '#source/checks/file-kinds.ts';

const elementLookup = ['getElement', 'ById('].join('');
const hexColorPattern = /^(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/iu;
const pageAnchorReferencePattern = /["'`]\/(?:[a-z0-9-]+\/)*#([a-z][a-z0-9-]*)["'`]/gu;
const referencePattern =
  /\b(?:aria-controls|aria-describedby|aria-errormessage|aria-labelledby|for)="([^"]*)"/gu;
const skipLinkTarget = 'content';
const svgReferencePattern = /(?:href="#|url\(#)([A-Za-z_][\w-]*)/gu;

export function identifierProblems(sourceTexts: ReadonlyArray<SourceText>): ReadonlyArray<string> {
  const files = sourceTexts.filter(
    ({ filePath }) =>
      isMarkupFile(filePath) || isScriptWithCommonModuleFile(filePath) || isCssFile(filePath),
  );
  const allowed = referencedIdentifiers(files);
  return files.flatMap((file) => fileIdentifierProblems(file, allowed));
}

function fileIdentifierProblems(
  file: SourceText,
  allowed: ReadonlySet<string>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  if (isMarkupFile(file.filePath)) {
    for (const [, name = ''] of file.text.matchAll(/(?<![\w-])id="([^"]+)"/gu)) {
      if (allowed.has(name)) {
        continue;
      }
      problems.push(`${file.filePath} gives ${name} an id`);
    }
  }
  if (file.text.includes(elementLookup)) {
    problems.push(`${file.filePath} uses ${elementLookup.slice(0, -1)}`);
  }
  for (const [, name = ''] of file.text.matchAll(
    /querySelector(?:All)?\(\s*[`'"]#([A-Za-z_][\w-]*)/gu,
  )) {
    if (allowed.has(name)) {
      continue;
    }
    problems.push(`${file.filePath} selects #${name}`);
  }
  if (isCssFile(file.filePath)) {
    problems.push(...styleIdentifierProblems(file, allowed));
  }
  return problems;
}

function referencedIdentifiers(files: ReadonlyArray<SourceText>): ReadonlySet<string> {
  const allowed = new Set<string>([skipLinkTarget]);
  for (const file of files) {
    for (const [, value = ''] of file.text.matchAll(referencePattern)) {
      for (const name of value.split(/\s+/u)) {
        allowed.add(name);
      }
    }
    for (const [, name = ''] of file.text.matchAll(svgReferencePattern)) {
      allowed.add(name);
    }
    for (const [, name = ''] of file.text.matchAll(pageAnchorReferencePattern)) {
      allowed.add(name);
    }
  }
  return allowed;
}

function styleIdentifierProblems(
  file: SourceText,
  allowed: ReadonlySet<string>,
): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const [, name = ''] of blankedStrings(file.text).matchAll(
    /(?:^|[^-\w#])#([A-Za-z_][\w-]*)/gu,
  )) {
    if (allowed.has(name) || hexColorPattern.test(name)) {
      continue;
    }
    problems.push(`${file.filePath} selects #${name}`);
  }
  return problems;
}
