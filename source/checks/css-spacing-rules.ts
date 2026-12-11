import { matchingBrace, readUntilBraceOrSemicolon } from "#source/checks/css-text.ts";
import { isOxfmtConfigurationFile, isPackageJsonFile } from "#source/checks/file-kinds.ts";

enum GapMode {
  KEEP = "keep",
  NONE = "none",
  ONE = "one",
}

enum NodeKind {
  AT_RULE = "at-rule",
  AT_STATEMENT = "at-statement",
  COMMENT = "comment",
  DECLARATION = "declaration",
  RULE = "rule",
}

const COMMENT_MARK_LENGTH = 2;

export function cssSpacingProblems(filePath: string, text: string): ReadonlyArray<string> {
  const normalized = normalizeCssSpacing(text);
  if (normalized === text) {
    return [];
  }
  return [
    `${filePath} must keep one blank line between CSS rules at line ${String(firstDifferentLineNumber(text, normalized))}`,
  ];
}

export function formatterCssProblems(filePath: string, text: string): ReadonlyArray<string> {
  if (isPackageJsonFile(filePath)) {
    return text.includes("format-astro.ts") && text.includes("--check")
      ? []
      : [`${filePath} does not check Astro formatting`];
  }
  if (!isOxfmtConfigurationFile(filePath)) {
    return [];
  }
  const patterns = ignorePatterns(text);
  return patterns.includes("*.css") && patterns.includes("*.astro")
    ? []
    : [`${filePath} lets the formatter change CSS blank lines`];
}

export function normalizeCssSpacing(text: string): string {
  return normalizedList(text, 0, false).text;
}

function emptyLineCount(gap: string): number {
  return gap.match(/\n[ \t]*(?=\n)/gu)?.length ?? 0;
}

function firstDifferentLineNumber(original: string, normalized: string): number {
  const originalLines = original.split("\n");
  const normalizedLines = normalized.split("\n");
  let lineIndex = 0;
  while (
    lineIndex < originalLines.length &&
    lineIndex < normalizedLines.length &&
    originalLines[lineIndex] === normalizedLines[lineIndex]
  ) {
    lineIndex += 1;
  }
  return lineIndex + 1;
}

function formattedGap(gap: string, mode: GapMode): string {
  const [, indent = ""] = /\n([ \t]*)$/u.exec(gap) ?? [];
  switch (mode) {
    case GapMode.KEEP: {
      break;
    }
    case GapMode.NONE: {
      return `\n${indent}`;
    }
    case GapMode.ONE: {
      return `\n\n${indent}`;
    }
  }
  if (emptyLineCount(gap) > 0) {
    return `\n\n${indent}`;
  }
  return gap.includes("\n") ? `\n${indent}` : gap;
}

function gapMode(
  isNested: boolean,
  hasSeenChild: boolean,
  previousKind: NodeKind | null,
  kind: NodeKind,
): GapMode {
  if (kind === NodeKind.COMMENT || kind === NodeKind.DECLARATION) {
    return GapMode.KEEP;
  }
  if (!hasSeenChild) {
    return isNested ? GapMode.NONE : GapMode.KEEP;
  }
  if (kind === NodeKind.AT_STATEMENT && previousKind === NodeKind.AT_STATEMENT) {
    return GapMode.NONE;
  }
  return previousKind === NodeKind.COMMENT ? GapMode.KEEP : GapMode.ONE;
}

function ignorePatterns(text: string): ReadonlyArray<string> {
  const [, body = ""] = /"ignorePatterns"\s*:\s*\[([\s\S]*?)\]/u.exec(text) ?? [];
  const patterns: string[] = [];
  for (const [, pattern = ""] of body.matchAll(/"([^"]+)"/gu)) {
    patterns.push(pattern);
  }
  return patterns;
}

function normalizedList(text: string, index: number, isNested: boolean): CssSlice {
  let output = "";
  let cursor = index;
  let previousKind: NodeKind | null = null;
  while (cursor < text.length) {
    const gapStart = cursor;
    cursor = skipWhitespace(text, cursor);
    if (cursor >= text.length || (isNested && text.charAt(cursor) === "}")) {
      output += formattedGap(text.slice(gapStart, cursor), GapMode.KEEP);
      break;
    }
    const node = readNode(text, cursor);
    const mode = gapMode(isNested, previousKind != null, previousKind, node.kind);
    output += formattedGap(text.slice(gapStart, node.start), mode);
    output += node.hasBlock ? normalizedBlock(text, node) : text.slice(node.start, node.end);
    previousKind = node.kind;
    cursor = node.end;
  }
  return { index: cursor, text: output };
}

function normalizedBlock(text: string, node: ParsedNode): string {
  const open = text.indexOf("{", node.start);
  const inner = normalizedList(text, open + 1, true);
  return `${text.slice(node.start, open + 1)}${inner.text}}`;
}

function readNode(text: string, index: number): ParsedNode {
  if (text.startsWith("/*", index)) {
    const end = text.indexOf("*/", index + COMMENT_MARK_LENGTH);
    return {
      end: end === -1 ? text.length : end + COMMENT_MARK_LENGTH,
      hasBlock: false,
      kind: NodeKind.COMMENT,
      start: index,
    };
  }
  const isAtRule = text.charAt(index) === "@";
  const headerEnd = readUntilBraceOrSemicolon(text, index, text.length);
  if (text.charAt(headerEnd) === "{") {
    return {
      end: matchingBrace(text, headerEnd) + 1,
      hasBlock: true,
      kind: isAtRule ? NodeKind.AT_RULE : NodeKind.RULE,
      start: index,
    };
  }
  return {
    end: text.charAt(headerEnd) === ";" ? headerEnd + 1 : headerEnd,
    hasBlock: false,
    kind: isAtRule ? NodeKind.AT_STATEMENT : NodeKind.DECLARATION,
    start: index,
  };
}

function skipWhitespace(text: string, index: number): number {
  let cursor = index;
  while (cursor < text.length && /\s/u.test(text.charAt(cursor))) {
    cursor += 1;
  }
  return cursor;
}

type CssSlice = {
  index: number;
  text: string;
};

type ParsedNode = {
  end: number;
  hasBlock: boolean;
  kind: NodeKind;
  start: number;
};
