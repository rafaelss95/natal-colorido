import type { BookAssets } from '#build/book-assets';
import { artUrl } from '#build/book-assets';

const HALF_RATIO = 0.5;
const MINIMUM_VIEW_RATIO = 0.3;
const POINT_FRACTION_DIGIT_COUNT = 1;

export function pageCropHtml(
  assets: Pick<BookAssets, 'artFolder'>,
  { bottom, drawingId, left, page, right, top }: PageCrop,
): string {
  const width = right - left;
  const height = bottom - top;
  const minimumViewSize = page.width * MINIMUM_VIEW_RATIO;
  const viewWidth = Math.max(width, minimumViewSize);
  const viewHeight = Math.max(height, minimumViewSize);
  const viewBox = [
    left - (viewWidth - width) * HALF_RATIO,
    top - (viewHeight - height) * HALF_RATIO,
    viewWidth,
    viewHeight,
  ]
    .map((value) => value.toFixed(POINT_FRACTION_DIGIT_COUNT))
    .join(' ');
  const clip = `<svg height="${String(height)}" viewBox="${String(left)} ${String(top)} ${String(width)} ${String(height)}" width="${String(width)}" x="${String(left)}" y="${String(top)}">`;
  const image = `<image height="${String(page.height)}" href="${artUrl(assets, drawingId)}" width="${String(page.width)}"/>`;
  return `<svg class="page-crop" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">${clip}${image}</svg></svg>`;
}

export type PageCrop = {
  bottom: number;
  drawingId: string;
  left: number;
  page: PageSize;
  right: number;
  top: number;
};

type PageSize = { height: number; width: number };
