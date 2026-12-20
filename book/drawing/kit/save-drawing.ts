import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function savePage(directory: string, name: string, page: PageText): void {
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, `${name}-color.svg`), page.color);
  writeFileSync(join(directory, `${name}.svg`), page.line);
}

export type PageText = { color: string; line: string };
