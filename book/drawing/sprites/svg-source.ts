import { numberFrom } from '@rafaelss95/toolkit/parsed-number';

const SPACE_PATTERN = /\s+/u;
const inheritedAttributeNames = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
] as const;
const VIEW_BOX_PATTERN = /viewBox="(?<values>[^"]+)"/u;
const SVG_OPEN = '<svg';
const SVG_CLOSE = '</svg>';

export function inheritedGroup(source: SvgSource, inner: string): string {
  const attributes: string[] = [];
  for (const name of inheritedAttributeNames) {
    const value = new RegExp(` ${name}="(?<value>[^"]+)"`, 'u').exec(source.openTag)?.groups?.value;
    if (value == null) {
      continue;
    }
    attributes.push(`${name}="${value}"`);
  }
  return attributes.length === 0 ? inner : `<g ${attributes.join(' ')}>${inner}</g>`;
}

export function readSvgSource(text: string): SvgSource {
  const values = VIEW_BOX_PATTERN.exec(text)?.groups?.values?.trim().split(SPACE_PATTERN) ?? [];
  const [left = 0, top = 0, width = 0, height = 0] = values.map((value) => numberFrom(value));
  const openStart = text.indexOf(SVG_OPEN);
  const openTag = text.slice(openStart, text.indexOf('>', openStart) + 1);
  const inner = text.slice(text.indexOf(openTag) + openTag.length, text.lastIndexOf(SVG_CLOSE));
  return { inner, openTag, viewBox: { height, left, top, width } };
}

export function withoutPatterns(inner: string, patterns: ReadonlyArray<RegExp>): string {
  let result = inner;
  for (const pattern of patterns) {
    result = result.replaceAll(pattern, '');
  }
  return result;
}

export type SvgSource = { inner: string; openTag: string; viewBox: ViewBox };

export type ViewBox = { height: number; left: number; top: number; width: number };
