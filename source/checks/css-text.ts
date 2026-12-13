const COMMENT_MARK_LENGTH = 2;
const ESCAPED_PAIR_LENGTH = 2;

export function blankedStrings(text: string): string {
  let result = '';
  let quote = '';
  for (let index = 0; index < text.length; index += 1) {
    const character = text.charAt(index);
    if (quote.length > 0) {
      result += ' ';
      if (character === quote && text.charAt(index - 1) !== '\\') {
        quote = '';
      }
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      result += ' ';
      continue;
    }
    result += character;
  }
  return result;
}

export function matchingBrace(text: string, open: number): number {
  let depth = 0;
  let cursor = open;
  while (cursor < text.length) {
    const skipped = skippedQuoteOrComment(text, cursor, text.length);
    if (skipped !== cursor) {
      cursor = skipped;
      continue;
    }
    const character = text.charAt(cursor);
    if (character === '{') {
      depth += 1;
    } else if (character === '}' && depth === 1) {
      return cursor;
    } else if (character === '}') {
      depth -= 1;
    }
    cursor += 1;
  }
  return Math.max(text.length - 1, open);
}

export function readUntilBraceOrSemicolon(text: string, index: number, end: number): number {
  let cursor = index;
  let parenthesisDepth = 0;
  while (cursor < end) {
    const skipped = skippedQuoteOrComment(text, cursor, end);
    if (skipped !== cursor) {
      cursor = skipped;
      continue;
    }
    const character = text.charAt(cursor);
    if (character === '(') {
      parenthesisDepth += 1;
    } else if (character === ')') {
      parenthesisDepth -= 1;
    } else if (parenthesisDepth === 0 && '{;}'.includes(character)) {
      return cursor;
    }
    cursor += 1;
  }
  return end;
}

export function skipGap(text: string, index: number, end: number): number {
  let cursor = index;
  while (cursor < end) {
    if (/\s/u.test(text.charAt(cursor))) {
      cursor += 1;
      continue;
    }
    if (!text.startsWith('/*', cursor)) {
      break;
    }
    const commentEnd = text.indexOf('*/', cursor + COMMENT_MARK_LENGTH);
    cursor = commentEnd === -1 ? end : commentEnd + COMMENT_MARK_LENGTH;
  }
  return cursor;
}

export function withoutComments(text: string): string {
  return text.replaceAll(/\/\*[\s\S]*?\*\//gu, ' ');
}

function skippedQuoteOrComment(text: string, index: number, end: number): number {
  if (text.startsWith('/*', index)) {
    const commentEnd = text.indexOf('*/', index + COMMENT_MARK_LENGTH);
    return commentEnd === -1 ? end : commentEnd + COMMENT_MARK_LENGTH;
  }
  const quote = text.charAt(index);
  if (quote !== '"' && quote !== "'") {
    return index;
  }
  let cursor = index + 1;
  while (cursor < end && text.charAt(cursor) !== quote) {
    cursor += text.charAt(cursor) === '\\' ? ESCAPED_PAIR_LENGTH : 1;
  }
  return Math.min(cursor + 1, end);
}
