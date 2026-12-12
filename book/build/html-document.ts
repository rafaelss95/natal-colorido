import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHtml } from '#build/html-text.ts';

const fontFiles = [
  {
    family: 'Fraunces',
    specifier: '@fontsource-variable/fraunces/files/fraunces-latin-standard-normal.woff2',
  },
  { family: 'Geist', specifier: '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2' },
] as const;

export function htmlDocument({ body, styles, title }: HtmlDocument): string {
  const style = [fontFaces(), styles].flat().join('\n');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${style}</style></head><body>${body}</body></html>`;
}

export function styleSheet(fileName: string): string {
  return readFileSync(join(import.meta.dirname, fileName), 'utf8');
}

function fontFaces(): string {
  return fontFiles
    .map(({ family, specifier }) => {
      const data = readFileSync(fileURLToPath(import.meta.resolve(specifier))).toString('base64');
      return `@font-face { font-family: ${family}; font-weight: 100 900; src: url(data:font/woff2;base64,${data}) format("woff2"); }`;
    })
    .join('\n');
}

type HtmlDocument = { body: string; styles: ReadonlyArray<string>; title: string };
