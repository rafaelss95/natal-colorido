import { formatCopyText } from '#source/copy.ts';

const htmlEscapes = new Map<string, string>([
  ['"', '&quot;'],
  ['&', '&amp;'],
  ["'", '&#x27;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
]);

export function copyHtml(template: string, values: Readonly<Record<string, string>>): string {
  return formatCopyText(escapeHtml(template), values);
}

export function escapeHtml(text: string): string {
  return text.replaceAll(/["&'<>]/gu, (character) => htmlEscapes.get(character) ?? character);
}

export function strongHtml(text: string): string {
  return `<strong>${escapeHtml(text)}</strong>`;
}
