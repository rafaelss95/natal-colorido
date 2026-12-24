import { parse } from 'postcss';

const HEXADECIMAL_RADIX = 16;
const RANGE_PATTERN = /U\+(?<first>[\dA-F]+)(?:-(?<last>[\dA-F]+))?/gu;

export function fontCharacters(styles: string, fileName: string): ReadonlySet<string> {
  const characters = new Set<string>();
  parse(styles).walkAtRules('font-face', (face) => {
    const descriptors = new Map<string, string>();
    face.walkDecls(({ prop, value }) => {
      descriptors.set(prop, value);
    });
    if (descriptors.get('src')?.includes(`/${fileName}'`) !== true) {
      return;
    }
    for (const { groups } of (descriptors.get('unicode-range') ?? '').matchAll(RANGE_PATTERN)) {
      const first = codePoint(groups?.first);
      const last = codePoint(groups?.last ?? groups?.first);
      for (let point = first; point <= last; point += 1) {
        characters.add(String.fromCodePoint(point));
      }
    }
  });
  return characters;
}

function codePoint(hexadecimal = '0'): number {
  return Number.parseInt(hexadecimal, HEXADECIMAL_RADIX);
}
