import { Color } from '#drawing/kit/color';
import { formatFixed } from '#drawing/kit/number-format';
import { Version } from '#drawing/kit/version';

const POSITION_DIGIT_COUNT = 1;
const SCALE_DIGIT_COUNT = 4;
const DEFAULT_SPRITE_PREFIX = 'sp';

export enum DrawingItemKind {
  GROUP_END = 'group-end',
  GROUP_START = 'group-start',
  LINE = 'line',
  PAINT = 'paint',
  RAW = 'raw',
  SHAPE = 'shape',
  TUBE = 'tube',
}

const shapeDefaults: ShapeDefaults = {
  colorWidth: null,
  lineFill: Color.WHITE,
  lineStroke: Color.OUTLINE,
  lineWidth: null,
  only: null,
  shades: [],
  stroke: Color.OUTLINE,
};
const lineDefaults: LineDefaults = {
  clip: null,
  color: Color.OUTLINE,
  colorWidth: null,
  lineColor: Color.OUTLINE,
  lineWidth: null,
  only: null,
};

export class Drawing {
  readonly height: number;
  readonly width: number;
  readonly #items: DrawingItem[] = [];
  readonly #spritePrefix: string;
  #spriteCount = 0;

  constructor(width: number, height: number, spritePrefix = DEFAULT_SPRITE_PREFIX) {
    this.height = height;
    this.width = width;
    this.#spritePrefix = spritePrefix;
  }

  group(placement: GroupPlacement, draw: () => void): void {
    const scale = placement.scale ?? 1;
    const horizontalScale = placement.isFlipped === true ? -scale : scale;
    const translate = `${position(placement.left)} ${position(placement.top)}`;
    const rotate = position(placement.rotation ?? 0);
    const scales = `${scaleText(horizontalScale)} ${scaleText(scale)}`;
    const transform = `translate(${translate}) rotate(${rotate}) scale(${scales})`;
    this.#items.push({ kind: DrawingItemKind.GROUP_START, scale, transform });
    draw();
    this.#items.push({ kind: DrawingItemKind.GROUP_END });
  }

  items(): ReadonlyArray<DrawingItem> {
    return this.#items;
  }

  line(path: string, style: LineStyle = {}): void {
    this.#items.push({ kind: DrawingItemKind.LINE, path, style: { ...lineDefaults, ...style } });
  }

  nextSpriteIdentifier(): string {
    this.#spriteCount += 1;
    return `${this.#spritePrefix}${String(this.#spriteCount)}`;
  }

  paint(path: string, style: PaintStyle): void {
    this.#items.push({
      fill: style.fill,
      kind: DrawingItemKind.PAINT,
      only: style.isInBothVersions === true ? null : Version.COLOR,
      opacity: style.opacity ?? null,
      path,
    });
  }

  raw(line: string, color: string): void {
    this.#items.push({ color, kind: DrawingItemKind.RAW, line });
  }

  shape(path: string, style: ShapeStyle): void {
    this.#items.push({ kind: DrawingItemKind.SHAPE, path, style: { ...shapeDefaults, ...style } });
  }

  tube(path: string, style: TubeStyle): void {
    this.#items.push({
      fill: style.fill,
      innerWidth: style.innerWidth,
      kind: DrawingItemKind.TUBE,
      lineFill: style.lineFill ?? Color.WHITE,
      path,
    });
  }
}

function position(value: number): string {
  return formatFixed(value, POSITION_DIGIT_COUNT);
}

function scaleText(value: number): string {
  return formatFixed(value, SCALE_DIGIT_COUNT);
}

export type DrawingItem =
  | GroupEndItem
  | GroupStartItem
  | LineItem
  | PaintItem
  | RawItem
  | ShapeItem
  | TubeItem;

type GroupEndItem = { kind: DrawingItemKind.GROUP_END };

export type GroupPlacement = {
  isFlipped?: boolean;
  left: number;
  rotation?: number;
  scale?: number;
  top: number;
};

type GroupStartItem = { kind: DrawingItemKind.GROUP_START; scale: number; transform: string };

type LineDefaults = {
  clip: string | null;
  color: string;
  colorWidth: number | null;
  lineColor: string;
  lineWidth: number | null;
  only: Version | null;
};

export type LineItem = { kind: DrawingItemKind.LINE; path: string; style: LineDefaults };

export type LineStyle = {
  clip?: string | null;
  color?: string;
  colorWidth?: number | null;
  lineColor?: string;
  lineWidth?: number | null;
  only?: Version;
};

export type PaintItem = {
  fill: string;
  kind: DrawingItemKind.PAINT;
  only: Version | null;
  opacity: string | null;
  path: string;
};

export type PaintStyle = { fill: string; isInBothVersions?: boolean; opacity?: string };

type RawItem = { color: string; kind: DrawingItemKind.RAW; line: string };

type ResolvedShapeStyle = ShapeDefaults & Pick<ShapeStyle, 'fill'>;

export type Shade = { fill: string; opacity?: string; path: string };

type ShapeDefaults = {
  colorWidth: number | null;
  lineFill: string;
  lineStroke: string | null;
  lineWidth: number | null;
  only: Version | null;
  shades: ReadonlyArray<Shade>;
  stroke: string | null;
};

export type ShapeItem = { kind: DrawingItemKind.SHAPE; path: string; style: ResolvedShapeStyle };

export type ShapeStyle = {
  colorWidth?: number | null;
  fill: string;
  lineFill?: string;
  lineStroke?: string | null;
  lineWidth?: number | null;
  only?: Version;
  shades?: ReadonlyArray<Shade>;
  stroke?: string | null;
};

export type TubeItem = {
  fill: string;
  innerWidth: number;
  kind: DrawingItemKind.TUBE;
  lineFill: string;
  path: string;
};

export type TubeStyle = { fill: string; innerWidth: number; lineFill?: string };
