import { parse } from '@astrojs/compiler-rs';
import typescript from 'typescript';
import type { SourceText } from '#source/checks/files';
import { templateText } from '#source/checks/astro-sections';
import { isAstroFile, isCopyFile, isScriptFile, relativePath } from '#source/checks/file-kinds';
import { parsedSource, scriptTexts } from '#source/checks/syntax-tree';

const copyKeyPattern = /^[a-z][a-zA-Z0-9]*$/u;
const copyReferencePattern = /\b(?:bookCopy|copy)\.text\.([A-Za-z_]\w*)/gu;
const copyTextPrefixes = ['bookCopy.text.', 'copy.text.'] as const;
const countStringPattern = /\bString\((\w*[Cc]ount)\)/gu;
const iconCharacterPattern = /(?![©®])[\p{Extended_Pictographic}★☆]/u;
const placeholderPattern = /\{\w+\}/u;
const skippedConsumerFolders = ['source/checks/', 'tests/'] as const;

export function copyProblems(
  root: string,
  sourceTexts: ReadonlyArray<SourceText>,
): ReadonlyArray<string> {
  const consumers = sourceTexts.filter(({ filePath }) => isCopyConsumer(root, filePath));
  const problems = consumers.flatMap((file) => compositionProblems(root, file));
  const copyFile = sourceTexts.find(({ filePath }) => isCopyFile(filePath));
  if (copyFile == null) {
    return problems;
  }
  const keys = copyTextKeys(copyFile.text);
  const consumerText = consumers.map(({ text }) => text).join('\n');
  for (const key of keys) {
    if (!copyKeyPattern.test(key)) {
      problems.push(`source/copy.ts text key ${key} must be English camelCase`);
    }
    if (!isReferencedKey(consumerText, key) && !isQuotedKey(consumerText, key)) {
      problems.push(`source/copy.ts has unreferenced text key ${key}`);
    }
  }
  const definedKeys = new Set(keys);
  for (const [key, paths] of referencedKeys(root, consumers)) {
    if (definedKeys.has(key)) {
      continue;
    }
    problems.push(`source/copy.ts is missing text key ${key} referenced in ${paths.join(', ')}`);
  }
  for (const key of placeholderKeys(copyFile.text)) {
    problems.push(
      `source/copy.ts text key ${key} has a placeholder, use a function that takes the value`,
    );
  }
  for (const [, count = ''] of copyFile.text.matchAll(countStringPattern)) {
    problems.push(
      `source/copy.ts writes ${count} with String(), use countedText or countForm so the words agree with the count`,
    );
  }
  for (const [lineIndex, line] of copyFile.text.split('\n').entries()) {
    if (!iconCharacterPattern.test(line)) {
      continue;
    }
    problems.push(`source/copy.ts contains an icon character on line ${String(lineIndex + 1)}`);
  }
  return problems;
}

function astroCompositionLineNumbers(text: string): ReadonlyArray<number> {
  const template = templateText(text);
  const templateOffset = text.length - template.length;
  const lineNumbers: number[] = [];
  const visit = (value: unknown, isInsidePlus: boolean): void => {
    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, isInsidePlus);
      }
      return;
    }
    if (!isAstroNode(value) || isEmbeddedBlock(value)) {
      return;
    }
    const type = stringProperty(value, 'type');
    const isPlus = type === 'BinaryExpression' && stringProperty(value, 'operator') === '+';
    const isTemplate = type === 'TemplateLiteral';
    if ((isTemplate || (isPlus && !isInsidePlus)) && hasAstroCopyText(value)) {
      const start = typeof value.start === 'number' ? value.start : 0;
      lineNumbers.push(text.slice(0, templateOffset + start).split('\n').length);
    }
    for (const [key, child] of Object.entries(value)) {
      if (key === 'parent') {
        continue;
      }
      visit(child, isPlus);
    }
  };
  visit(parse(template).ast.body, false);
  return lineNumbers;
}

function astroMemberPath(value: unknown): string {
  if (!isAstroNode(value)) {
    return '';
  }
  if (stringProperty(value, 'type') === 'Identifier') {
    return stringProperty(value, 'name');
  }
  const property = stringProperty(value.property, 'name');
  return `${astroMemberPath(value.object)}.${property}`;
}

function compositionProblems(root: string, file: SourceText): ReadonlyArray<string> {
  const path = relativePath(root, file.filePath);
  const lineNumbers = scriptTexts(file.filePath, file.text).flatMap((script) => {
    const source = parsedSource(file.filePath, script.text, script.kind);
    return scriptCompositionOffsets(source).map(
      (offset) => file.text.slice(0, script.start + offset).split('\n').length,
    );
  });
  if (isAstroFile(file.filePath)) {
    lineNumbers.push(...astroCompositionLineNumbers(file.text));
  }
  return lineNumbers.map(
    (lineNumber) =>
      `${path}:${String(lineNumber)} composes copy text, use a source/copy.ts function that takes the value`,
  );
}

function copyTextKeys(text: string): ReadonlyArray<string> {
  const source = parsedSource('copy.ts', text);
  const keys: string[] = [];
  const visit = (node: typescript.Node): void => {
    const textObject = textObjectLiteral(node);
    if (textObject == null) {
      typescript.forEachChild(node, visit);
      return;
    }
    for (const property of textObject.properties) {
      if (property.name == null) {
        continue;
      }
      keys.push(propertyNameText(property.name));
    }
  };
  visit(source);
  return keys;
}

function hasAstroCopyText(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => hasAstroCopyText(item));
  }
  if (!isAstroNode(value)) {
    return false;
  }
  if (
    stringProperty(value, 'type') === 'MemberExpression' &&
    isCopyTextPath(astroMemberPath(value))
  ) {
    return true;
  }
  return Object.entries(value).some(([key, child]) => key !== 'parent' && hasAstroCopyText(child));
}

function hasScriptCopyText(node: typescript.Node, source: typescript.SourceFile): boolean {
  if (typescript.isPropertyAccessExpression(node) && isCopyTextPath(node.getText(source))) {
    return true;
  }
  return typescript.forEachChild(node, (child) => hasScriptCopyText(child, source)) === true;
}

function isAstroNode(value: unknown): value is AstroNode {
  return typeof value === 'object' && value != null;
}

function isCopyConsumer(root: string, filePath: string): boolean {
  const path = relativePath(root, filePath);
  return (
    (isScriptFile(path) || isAstroFile(path)) &&
    !isCopyFile(path) &&
    !skippedConsumerFolders.some((folder) => path.startsWith(folder))
  );
}

function isCopyTextPath(path: string): boolean {
  return copyTextPrefixes.some((prefix) => `${path}.`.startsWith(prefix));
}

function isEmbeddedBlock(value: AstroNode): boolean {
  if (stringProperty(value, 'type') !== 'JSXElement' || !isAstroNode(value.openingElement)) {
    return false;
  }
  const name = stringProperty(value.openingElement.name, 'name').toLowerCase();
  return name === 'script' || name === 'style';
}

function isReferencedKey(text: string, key: string): boolean {
  return [...text.matchAll(copyReferencePattern)].some(
    ([, referencedKey]) => referencedKey === key,
  );
}

function isQuotedKey(text: string, key: string): boolean {
  return text.includes(`"${key}"`) || text.includes(`'${key}'`);
}

function placeholderKeys(text: string): ReadonlyArray<string> {
  const source = parsedSource('copy.ts', text);
  const keys: string[] = [];
  const visit = (node: typescript.Node): void => {
    const textObject = textObjectLiteral(node);
    if (textObject == null) {
      typescript.forEachChild(node, visit);
      return;
    }
    for (const property of textObject.properties) {
      if (
        !typescript.isPropertyAssignment(property) ||
        !typescript.isStringLiteralLike(property.initializer) ||
        !placeholderPattern.test(property.initializer.text)
      ) {
        continue;
      }
      keys.push(propertyNameText(property.name));
    }
  };
  visit(source);
  return keys;
}

function propertyNameText(name: typescript.PropertyName): string {
  if (typescript.isIdentifier(name) || typescript.isStringLiteral(name)) {
    return name.text;
  }
  return name.getText();
}

function referencedKeys(
  root: string,
  consumers: ReadonlyArray<SourceText>,
): ReadonlyMap<string, ReadonlyArray<string>> {
  const references = new Map<string, string[]>();
  for (const { filePath, text } of consumers) {
    for (const [, key = ''] of text.matchAll(copyReferencePattern)) {
      const paths = references.get(key) ?? [];
      const path = relativePath(root, filePath);
      if (!paths.includes(path)) {
        paths.push(path);
      }
      references.set(key, paths);
    }
  }
  return references;
}

function scriptCompositionOffsets(source: typescript.SourceFile): ReadonlyArray<number> {
  const offsets: number[] = [];
  const visit = (node: typescript.Node): void => {
    const isPlus =
      typescript.isBinaryExpression(node) &&
      node.operatorToken.kind === typescript.SyntaxKind.PlusToken &&
      !isPlusOperand(node);
    if ((isPlus || typescript.isTemplateExpression(node)) && hasScriptCopyText(node, source)) {
      offsets.push(node.getStart(source));
    }
    typescript.forEachChild(node, visit);
  };
  visit(source);
  return offsets;
}

function isPlusOperand(node: typescript.Node): boolean {
  let { parent } = node;
  while (typescript.isParenthesizedExpression(parent)) {
    ({ parent } = parent);
  }
  return (
    typescript.isBinaryExpression(parent) &&
    parent.operatorToken.kind === typescript.SyntaxKind.PlusToken
  );
}

function stringProperty(value: unknown, property: string): string {
  if (!isAstroNode(value)) {
    return '';
  }
  const result = value[property];
  return typeof result === 'string' ? result : '';
}

function textObjectLiteral(node: typescript.Node): typescript.ObjectLiteralExpression | null {
  if (!typescript.isPropertyAssignment(node) || propertyNameText(node.name) !== 'text') {
    return null;
  }
  let { initializer } = node;
  while (typescript.isAsExpression(initializer) || typescript.isSatisfiesExpression(initializer)) {
    ({ expression: initializer } = initializer);
  }
  return typescript.isObjectLiteralExpression(initializer) ? initializer : null;
}

type AstroNode = Record<string, unknown>;
