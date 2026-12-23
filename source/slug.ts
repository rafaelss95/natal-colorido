const ACCENT_PATTERN = /\p{Diacritic}/gu;
const OUTER_DASH_PATTERN = /^-+|-+$/gu;
const SEPARATOR_PATTERN = /[^a-z0-9]+/gu;

export function slug(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(ACCENT_PATTERN, '')
    .toLowerCase()
    .replaceAll(SEPARATOR_PATTERN, '-')
    .replaceAll(OUTER_DASH_PATTERN, '');
}
