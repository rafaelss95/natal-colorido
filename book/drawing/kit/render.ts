import type {
  Drawing,
  DrawingItem,
  LineItem,
  PaintItem,
  ShapeItem,
  TubeItem,
} from '#drawing/kit/drawing.ts';
import { Color } from '#drawing/kit/color.ts';
import { DrawingItemKind } from '#drawing/kit/drawing.ts';
import { roundToDigits } from '#drawing/kit/number-format.ts';
import { Version } from '#drawing/kit/version.ts';

const COLOR_STROKE_WIDTH_IN_PIXELS = 7;
const LINE_STROKE_WIDTH_IN_PIXELS = 6;
const PREVIEW_HEIGHT_IN_PIXELS = 300;
const PREVIEW_WIDTH_IN_PIXELS = 240;
const STROKE_DIGIT_COUNT = 2;
const TUBE_SIDE_COUNT = 2;
const CLIP_PREFIX = 'c';
const ROUND_JOINS = 'stroke-linejoin="round" stroke-linecap="round"';
const ROUND_ENDS = 'stroke-linecap="round" stroke-linejoin="round"';

export function renderBody(drawing: Drawing, version: Version, clipPrefix: string): string {
  const writer = new SvgWriter(version, clipPrefix);
  writer.writeItems(drawing.items());
  return writer.definitionsText() + writer.bodyText();
}

export function renderDrawing(drawing: Drawing, version: Version): string {
  const writer = new SvgWriter(version, CLIP_PREFIX);
  writer.writeItems(drawing.items());
  const background = version === Version.COLOR ? Color.CREAM : Color.WHITE;
  const size = `width="${String(drawing.width)}" height="${String(drawing.height)}"`;
  const preview = `width="${String(PREVIEW_WIDTH_IN_PIXELS)}" height="${String(PREVIEW_HEIGHT_IN_PIXELS)}"`;
  const viewBox = `0 0 ${String(drawing.width)} ${String(drawing.height)}`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${preview} viewBox="${viewBox}">`,
    writer.definitionsText(),
    `<rect ${size} fill="${background}"/>`,
    writer.bodyText(),
    '</svg>\n',
  ].join('');
}

class SvgWriter {
  readonly #body: string[] = [];
  readonly #clipPrefix: string;
  readonly #definitions: string[] = [];
  readonly #isColor: boolean;
  readonly #scales: number[] = [1];
  readonly #version: Version;
  #clipCount = 0;

  constructor(version: Version, clipPrefix: string) {
    this.#clipPrefix = clipPrefix;
    this.#isColor = version === Version.COLOR;
    this.#version = version;
  }

  bodyText(): string {
    return this.#body.join('');
  }

  definitionsText(): string {
    return this.#definitions.length === 0 ? '' : `<defs>${this.#definitions.join('')}</defs>`;
  }

  writeItems(items: ReadonlyArray<DrawingItem>): void {
    for (const item of items) {
      this.#writeItem(item);
    }
  }

  #clip(path: string): string {
    this.#clipCount += 1;
    const identifier = `${this.#clipPrefix}${String(this.#clipCount)}`;
    this.#definitions.push(`<clipPath id="${identifier}"><path d="${path}"/></clipPath>`);
    return identifier;
  }

  #isSkipped(only: Version | null): boolean {
    return only != null && only !== this.#version;
  }

  #strokeWidth(width: number): number {
    const scale = this.#scales.at(-1) ?? 1;
    return roundToDigits((width * Math.sqrt(scale)) / scale, STROKE_DIGIT_COUNT);
  }

  #writeItem(item: DrawingItem): void {
    switch (item.kind) {
      case DrawingItemKind.GROUP_END: {
        this.#scales.pop();
        this.#body.push('</g>');
        return;
      }
      case DrawingItemKind.GROUP_START: {
        this.#scales.push((this.#scales.at(-1) ?? 1) * item.scale);
        this.#body.push(`<g transform="${item.transform}">`);
        return;
      }
      case DrawingItemKind.LINE: {
        this.#writeLine(item);
        return;
      }
      case DrawingItemKind.PAINT: {
        this.#writePaint(item);
        return;
      }
      case DrawingItemKind.RAW: {
        this.#body.push(this.#isColor ? item.color : item.line);
        return;
      }
      case DrawingItemKind.SHAPE: {
        this.#writeShape(item);
        return;
      }
      case DrawingItemKind.TUBE: {
        this.#writeTube(item);
      }
    }
  }

  #writeLine({ path, style }: LineItem): void {
    if (this.#isSkipped(style.only)) {
      return;
    }
    const width = this.#isColor
      ? (style.colorWidth ?? COLOR_STROKE_WIDTH_IN_PIXELS)
      : (style.lineWidth ?? style.colorWidth ?? LINE_STROKE_WIDTH_IN_PIXELS);
    const color = this.#isColor ? style.color : style.lineColor;
    const strokeWidth = String(this.#strokeWidth(width));
    const stroke = `<path d="${path}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" ${ROUND_ENDS}/>`;
    if (style.clip == null) {
      this.#body.push(stroke);
      return;
    }
    this.#body.push(`<g clip-path="url(#${this.#clip(style.clip)})">${stroke}</g>`);
  }

  #writePaint({ fill, only, opacity, path }: PaintItem): void {
    if (this.#isSkipped(only)) {
      return;
    }
    const opacityText = opacity == null ? '' : ` opacity="${opacity}"`;
    this.#body.push(`<path d="${path}" fill="${fill}"${opacityText}/>`);
  }

  #writeShape({ path, style }: ShapeItem): void {
    if (this.#isSkipped(style.only)) {
      return;
    }
    if (!this.#isColor) {
      const width = String(this.#strokeWidth(style.lineWidth ?? LINE_STROKE_WIDTH_IN_PIXELS));
      const stroke =
        style.lineStroke == null || style.lineStroke.length === 0
          ? ''
          : ` stroke="${style.lineStroke}" stroke-width="${width}" ${ROUND_JOINS}`;
      this.#body.push(`<path d="${path}" fill="${style.lineFill}" fill-rule="evenodd"${stroke}/>`);
      return;
    }
    this.#body.push(`<path d="${path}" fill="${style.fill}" fill-rule="evenodd"/>`);
    if (style.shades.length > 0) {
      const identifier = this.#clip(path);
      const shades = style.shades.map(({ fill, opacity, path: shadePath }) => {
        const opacityText = opacity == null ? '' : ` opacity="${opacity}"`;
        return `<path d="${shadePath}" fill="${fill}" fill-rule="evenodd"${opacityText}/>`;
      });
      this.#body.push(`<g clip-path="url(#${identifier})">${shades.join('')}</g>`);
    }
    if (style.stroke != null) {
      const width = String(this.#strokeWidth(style.colorWidth ?? COLOR_STROKE_WIDTH_IN_PIXELS));
      this.#body.push(
        `<path d="${path}" fill="none" stroke="${style.stroke}" stroke-width="${width}" ${ROUND_JOINS}/>`,
      );
    }
  }

  #writeTube({ fill, innerWidth, lineFill, path }: TubeItem): void {
    const edge = this.#isColor ? COLOR_STROKE_WIDTH_IN_PIXELS : LINE_STROKE_WIDTH_IN_PIXELS;
    const outerWidth = String(innerWidth + TUBE_SIDE_COUNT * this.#strokeWidth(edge));
    const innerColor = this.#isColor ? fill : lineFill;
    this.#body.push(
      `<path d="${path}" fill="none" stroke="${Color.OUTLINE}" stroke-width="${outerWidth}" ${ROUND_ENDS}/>`,
      `<path d="${path}" fill="none" stroke="${innerColor}" stroke-width="${String(innerWidth)}" ${ROUND_ENDS}/>`,
    );
  }
}
