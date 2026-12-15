import { readFileSync, readdirSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { blankedStrings, withoutComments } from '#source/checks/css-text';

const ASTRO_EXTENSION = '.astro';
const CSS_EXTENSION = '.css';
const classPattern = /(?<!\d)\.([a-z][a-z0-9-]*)/gu;
const globalEscapePattern = /:global\([^)]*\)/gu;
const sharedStylesFolder = join('src', 'styles');
const wordStartPattern = /(?<!^)(?=[A-Z])/gu;
let sharedClasses: ReadonlySet<string> | null = null;

export function componentClassProblems(filePath: string, style: string): ReadonlyArray<string> {
  if (extname(filePath) !== ASTRO_EXTENSION) {
    return [];
  }
  const name = componentClassName(filePath);
  const problems: string[] = [];
  for (const className of classNames(style)) {
    if (
      className === name ||
      className.startsWith(`${name}-`) ||
      sharedClassNames().has(className)
    ) {
      continue;
    }
    problems.push(`${filePath} styles .${className}, name it ${name} or ${name}-*`);
  }
  return problems;
}

export function componentClassName(filePath: string): string {
  return basename(filePath, ASTRO_EXTENSION).replaceAll(wordStartPattern, '-').toLowerCase();
}

function classNames(style: string): ReadonlySet<string> {
  const text = withoutComments(blankedStrings(style)).replaceAll(globalEscapePattern, '');
  return new Set([...text.matchAll(classPattern)].map(([, className = '']) => className));
}

function sharedClassNames(): ReadonlySet<string> {
  if (sharedClasses != null) {
    return sharedClasses;
  }
  const names = new Set<string>();
  for (const file of readdirSync(sharedStylesFolder)) {
    if (extname(file) !== CSS_EXTENSION) {
      continue;
    }
    for (const className of classNames(readFileSync(join(sharedStylesFolder, file), 'utf8'))) {
      names.add(className);
    }
  }
  sharedClasses = names;
  return names;
}
