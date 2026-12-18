import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const iconFolder = join(process.cwd(), 'src', 'components', 'icons');

test('every icon component draws a path of its own through the shared icon path', () => {
  const iconFiles = readdirSync(iconFolder).filter((name) => name.endsWith('Icon.astro'));
  const paths = iconFiles.map((name) => iconPath(name));
  expect(iconFiles.length).toBeGreaterThan(0);
  expect(paths.every((path) => /^m/iu.test(path))).toBe(true);
  expect(new Set(paths).size).toBe(paths.length);
});

function iconPath(name: string): string {
  const text = readFileSync(join(iconFolder, name), 'utf8');
  const { path = '' } = /<IconPath\s[^>]*?path="(?<path>[^"]+)"/u.exec(text)?.groups ?? {};
  return path;
}
