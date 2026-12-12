export function svgPath(
  strings: TemplateStringsArray,
  ...values: ReadonlyArray<number | string>
): string {
  const [first = ''] = strings;
  let text = first;
  for (const [index, value] of values.entries()) {
    text += typeof value === 'number' ? String(value) : value;
    text += strings[index + 1] ?? '';
  }
  return text;
}
