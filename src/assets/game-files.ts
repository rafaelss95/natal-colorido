import type { ImageMetadata } from 'astro';
import type { DrawingData } from '#source/drawing-data.ts';
import { shownColorNumbers } from '#source/drawing-data.ts';

const drawingData = import.meta.glob<DrawingData>('/src/assets/game/*.ts', {
  eager: true,
  import: 'drawingData',
});
const inkUrls = import.meta.glob<string>('/src/assets/game/*-ink.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const mapUrls = import.meta.glob<string>('/src/assets/game/*-map.png', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const thumbImages = import.meta.glob<ImageMetadata>('/src/assets/game/*-thumb.webp', {
  eager: true,
  import: 'default',
});

export function gameFiles(id: string): GameFiles {
  const folder = '/src/assets/game/';
  const data = drawingData[`${folder}${id}.ts`];
  const ink = inkUrls[`${folder}${id}-ink.webp`];
  const map = mapUrls[`${folder}${id}-map.png`];
  const thumb = thumbImages[`${folder}${id}-thumb.webp`];
  if (data == null || ink == null || map == null || thumb == null) {
    throw new Error(`Missing game files for ${id}`);
  }
  return { colorCount: shownColorNumbers(data.palette, data.regions).size, ink, map, thumb };
}

export type GameFiles = { colorCount: number; ink: string; map: string; thumb: ImageMetadata };
