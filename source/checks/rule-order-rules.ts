import { matchingBrace, readUntilBraceOrSemicolon } from "#source/checks/css-text.ts";

const COMMENT_MARK_LENGTH = 2;
const conditionalAtRulePattern = /^@(?:container|media|supports)\b/u;
const digitsPattern = /^\d+$/u;

export function ruleOrderProblems(filePath: string, text: string): ReadonlyArray<string> {
  return blockProblems(filePath, text, { end: text.length, isTopLevel: true, start: 0 });
}

function blockProblems(filePath: string, text: string, block: Block): ReadonlyArray<string> {
  const problems: string[] = [];
  const order: OrderState = { atRule: null, importStatement: null, selector: null };
  for (
    let cursor = skipGap(text, block.start, block.end);
    cursor < block.end;
    cursor = skipGap(text, cursor, block.end)
  ) {
    const stop = readUntilBraceOrSemicolon(text, cursor, block.end);
    const header = text.slice(cursor, stop).replaceAll(/\s+/gu, " ").trim();
    if (text.charAt(stop) !== "{") {
      problems.push(...statementProblems(filePath, header, order));
      cursor = stop + 1;
      continue;
    }
    const close = matchingBrace(text, stop);
    cursor = close + 1;
    problems.push(...headerProblems(filePath, header, order, block.isTopLevel));
    if (header.startsWith("@") && !conditionalAtRulePattern.test(header)) {
      continue;
    }
    problems.push(
      ...blockProblems(filePath, text, { end: close, isTopLevel: false, start: stop + 1 }),
    );
  }
  return problems;
}

function headerProblems(
  filePath: string,
  header: string,
  order: OrderState,
  isTopLevel: boolean,
): ReadonlyArray<string> {
  if (conditionalAtRulePattern.test(header)) {
    return isTopLevel
      ? [`${filePath} has a top-level ${header}, nest it in the rule it changes`]
      : [];
  }
  const problems: string[] = [];
  if (header.startsWith("@")) {
    if (order.atRule != null && naturalOrder(order.atRule, header) > 0) {
      problems.push(`${filePath} at-rules are not alphabetical at ${header}`);
    }
    order.atRule = header;
    return problems;
  }
  if (order.atRule != null) {
    problems.push(`${filePath} rule ${header} comes after an at-rule`);
  }
  if (order.selector != null && naturalOrder(order.selector, header) > 0) {
    problems.push(`${filePath} rules are not alphabetical at ${header}`);
  }
  order.selector = header;
  return problems;
}

function naturalOrder(one: string, other: string): number {
  const oneChunks = one.match(/\d+|\D+/gu) ?? [];
  const otherChunks = other.match(/\d+|\D+/gu) ?? [];
  for (const [index, oneChunk] of oneChunks.entries()) {
    const otherChunk = otherChunks[index];
    if (otherChunk == null) {
      return 1;
    }
    if (oneChunk === otherChunk) {
      continue;
    }
    if (digitsPattern.test(oneChunk) && digitsPattern.test(otherChunk)) {
      return Number(oneChunk) - Number(otherChunk);
    }
    return oneChunk < otherChunk ? -1 : 1;
  }
  return oneChunks.length === otherChunks.length ? 0 : -1;
}

function skipGap(text: string, index: number, end: number): number {
  let cursor = index;
  while (cursor < end) {
    if (/\s/u.test(text.charAt(cursor))) {
      cursor += 1;
      continue;
    }
    if (!text.startsWith("/*", cursor)) {
      break;
    }
    const commentEnd = text.indexOf("*/", cursor + COMMENT_MARK_LENGTH);
    cursor = commentEnd === -1 ? end : commentEnd + COMMENT_MARK_LENGTH;
  }
  return cursor;
}

function statementProblems(
  filePath: string,
  statement: string,
  order: OrderState,
): ReadonlyArray<string> {
  if (!statement.startsWith("@import")) {
    return [];
  }
  const problems: string[] = [];
  if (order.importStatement != null && naturalOrder(order.importStatement, statement) > 0) {
    problems.push(`${filePath} imports are not alphabetical at ${statement}`);
  }
  order.importStatement = statement;
  return problems;
}

type Block = {
  end: number;
  isTopLevel: boolean;
  start: number;
};

type OrderState = {
  atRule: string | null;
  importStatement: string | null;
  selector: string | null;
};
