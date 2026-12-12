import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { escapeHtml } from '#build/html-text.ts';

const logoMarkSvg = readFileSync(join(import.meta.dirname, 'logo-mark.svg'), 'utf8').trim();

export function logoHtml(text: string): string {
  return `<span class="logo">${logoMarkSvg}${escapeHtml(text)}</span>`;
}
