const INDENT_SPACE_COUNT = 2;
const MINIMUM_BREAKING_ELEMENT_COUNT = 2;
const PRINT_COLUMN_COUNT = 100;

export class FixedDecimal {
  readonly fractionDigitCount: number;
  readonly value: number;

  constructor(value: number, fractionDigitCount: number) {
    this.fractionDigitCount = fractionDigitCount;
    this.value = value;
  }
}

export function formatJson(value: JsonValue): string {
  return `${formatValue(value, 0, 0)}\n`;
}

function collapsedText(value: JsonValue): string {
  if (value instanceof FixedDecimal) {
    return value.value.toFixed(value.fractionDigitCount);
  }
  if (isJsonArray(value)) {
    return `[${value.map((element) => collapsedText(element)).join(', ')}]`;
  }
  if (value != null && typeof value === 'object') {
    const entries = sortedEntries(value);
    if (entries.length === 0) {
      return '{}';
    }
    const members = entries.map(
      ([key, member]) => `${JSON.stringify(key)}: ${collapsedText(member)}`,
    );
    return `{ ${members.join(', ')} }`;
  }
  return JSON.stringify(value);
}

function formatValue(value: JsonValue, indent: number, reservedColumnCount: number): string {
  const collapsed = collapsedText(value);
  const isContainer =
    value != null && typeof value === 'object' && !(value instanceof FixedDecimal);
  if (!isContainer || (fits(collapsed, indent, reservedColumnCount) && !mustBreak(value))) {
    return collapsed;
  }
  const innerIndent = indent + INDENT_SPACE_COUNT;
  const padding = ' '.repeat(innerIndent);
  if (isJsonArray(value)) {
    const lines = value.map(
      (element, index) =>
        `${padding}${formatValue(element, innerIndent, trailingWidth(index, value.length))}`,
    );
    return `[\n${lines.join(',\n')}\n${' '.repeat(indent)}]`;
  }
  const entries = sortedEntries(value);
  const lines = entries.map(([key, member], index) => {
    const prefix = `${JSON.stringify(key)}: `;
    const memberText = formatValue(
      member,
      innerIndent,
      prefix.length + trailingWidth(index, entries.length),
    );
    return `${padding}${prefix}${memberText}`;
  });
  return `{\n${lines.join(',\n')}\n${' '.repeat(indent)}}`;
}

function fits(collapsed: string, indent: number, reservedColumnCount: number): boolean {
  return indent + reservedColumnCount + collapsed.length <= PRINT_COLUMN_COUNT;
}

function isJsonArray(value: JsonValue): value is ReadonlyArray<JsonValue> {
  return Array.isArray(value);
}

function mustBreak(value: JsonValue): boolean {
  if (!isJsonArray(value) || value.length < MINIMUM_BREAKING_ELEMENT_COUNT) {
    return false;
  }
  return value.every(
    (element) =>
      element != null &&
      typeof element === 'object' &&
      !(element instanceof FixedDecimal) &&
      (isJsonArray(element) ? element.length > 1 : Object.keys(element).length > 0),
  );
}

function sortedEntries(value: JsonObject): ReadonlyArray<readonly [string, JsonValue]> {
  return Object.keys(value)
    .toSorted()
    .map((key) => [key, value[key] ?? null] as const);
}

function trailingWidth(index: number, length: number): number {
  return index < length - 1 ? 1 : 0;
}

type JsonObject = { readonly [key: string]: JsonValue };

export type JsonValue =
  | boolean
  | FixedDecimal
  | JsonObject
  | null
  | number
  | ReadonlyArray<JsonValue>
  | string;
