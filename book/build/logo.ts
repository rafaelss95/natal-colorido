import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { escapeHtml } from '#build/html-text';

const LOGO_MARK_SVG = readFileSync(join(import.meta.dirname, 'logo-mark.svg'), 'utf8').trim();

export function logoHtml(text: string): string {
  return `<span class="logo">${LOGO_MARK_SVG}${escapeHtml(text)}</span>`;
}
