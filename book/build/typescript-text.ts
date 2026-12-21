const INDENT_SPACE_COUNT = 2;
const MINIMUM_BREAKING_ELEMENT_COUNT = 2;
const PRINT_COLUMN_COUNT = 100;
const TRAILING_COMMA_COLUMN_COUNT = 1;
const ESCAPED_CHARACTER_PATTERN = /['\\]/gu;

export class CodeReference {
  readonly code: string;

  constructor(code: string) {
    this.code = code;
  }
}

export function formatTypeScriptValue(value: CodeValue, reservedColumnCount: number): string {
  return formatValue(value, 0, reservedColumnCount);
}

function collapsedText(value: CodeValue): string {
  if (value instanceof CodeReference) {
    return value.code;
  }
  if (typeof value === 'string') {
    return `'${value.replaceAll(ESCAPED_CHARACTER_PATTERN, String.raw`\$&`)}'`;
  }
  if (isCodeArray(value)) {
    return `[${value.map((element) => collapsedText(element)).join(', ')}]`;
  }
  if (value != null && typeof value === 'object') {
    const entries = sortedEntries(value);
    if (entries.length === 0) {
      return '{}';
    }
    return `{ ${entries.map(([key, member]) => `${key}: ${collapsedText(member)}`).join(', ')} }`;
  }
  return String(value);
}

function formatValue(value: CodeValue, indent: number, reservedColumnCount: number): string {
  const collapsed = collapsedText(value);
  if (
    !isContainer(value) ||
    (indent + reservedColumnCount + collapsed.length <= PRINT_COLUMN_COUNT && !mustBreak(value))
  ) {
    return collapsed;
  }
  const innerIndent = indent + INDENT_SPACE_COUNT;
  const padding = ' '.repeat(innerIndent);
  const closingPadding = ' '.repeat(indent);
  if (isCodeArray(value)) {
    const lines = value.map(
      (element) => `${padding}${formatValue(element, innerIndent, TRAILING_COMMA_COLUMN_COUNT)},`,
    );
    return `[\n${lines.join('\n')}\n${closingPadding}]`;
  }
  const lines = sortedEntries(value).map(([key, member]) => {
    const prefix = `${key}: `;
    const memberText = formatValue(
      member,
      innerIndent,
      prefix.length + TRAILING_COMMA_COLUMN_COUNT,
    );
    return `${padding}${prefix}${memberText},`;
  });
  return `{\n${lines.join('\n')}\n${closingPadding}}`;
}

function isCodeArray(value: CodeValue): value is ReadonlyArray<CodeValue> {
  return Array.isArray(value);
}

function isContainer(value: CodeValue): value is CodeObject | ReadonlyArray<CodeValue> {
  return value != null && typeof value === 'object' && !(value instanceof CodeReference);
}

function mustBreak(value: CodeValue): boolean {
  if (!isCodeArray(value) || value.length < MINIMUM_BREAKING_ELEMENT_COUNT) {
    return false;
  }
  return value.every(
    (element) =>
      isContainer(element) &&
      (isCodeArray(element) ? element.length > 1 : Object.keys(element).length > 0),
  );
}

function sortedEntries(value: CodeObject): ReadonlyArray<readonly [string, CodeValue]> {
  return Object.keys(value)
    .toSorted()
    .map((key) => [key, value[key] ?? null] as const);
}

type CodeObject = { readonly [key: string]: CodeValue };

export type CodeValue =
  | boolean
  | CodeObject
  | CodeReference
  | null
  | number
  | ReadonlyArray<CodeValue>
  | string;
