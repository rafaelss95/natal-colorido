import type { BookAssets } from '#build/book-assets';
import { artUrl } from '#build/book-assets';

export function pageCropHtml(
  assets: Pick<BookAssets, 'artFolder'>,
  { bottom, drawingId, left, page, right, top }: PageCrop,
): string {
  const width = String(right - left);
  const height = String(bottom - top);
  const viewBox = `${String(left)} ${String(top)} ${width} ${height}`;
  const image = `<image height="${String(page.height)}" href="${artUrl(assets, drawingId)}" width="${String(page.width)}"/>`;
  return `<svg class="page-crop" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg"><svg height="${height}" viewBox="${viewBox}" width="${width}" x="${String(left)}" y="${String(top)}">${image}</svg></svg>`;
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
