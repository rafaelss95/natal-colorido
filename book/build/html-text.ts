const HTML_CHARACTER_PATTERN = /["&'<>]/gu;
const HTML_MARKER = '\u0000';
const htmlEscapes = new Map<string, string>([
  ['"', '&quot;'],
  ['&', '&amp;'],
  ["'", '&#x27;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
]);

export function copyHtml(text: (marker: string) => string, html: string): string {
  return escapeHtml(text(HTML_MARKER)).replace(HTML_MARKER, () => html);
}

export function escapeHtml(text: string): string {
  return text.replaceAll(
    HTML_CHARACTER_PATTERN,
    (character) => htmlEscapes.get(character) ?? character,
  );
}

export function strongHtml(text: string): string {
  return `<strong>${escapeHtml(text)}</strong>`;
}
