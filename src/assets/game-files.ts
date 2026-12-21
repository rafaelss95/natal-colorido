import type { ImageMetadata } from 'astro';
import type { DrawingData } from '#source/drawing-data';
import { shownColorNumbers } from '#source/drawing-data';
import { MissingGameFilesError } from '#source/errors/missing-game-files-error';

const drawingData = import.meta.glob<DrawingData>('/src/assets/game/*/data.ts', {
  eager: true,
  import: 'drawingData',
});
const inkUrls = import.meta.glob<string>('/src/assets/game/*/ink.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const mapUrls = import.meta.glob<string>('/src/assets/game/*/map.png', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const thumbImages = import.meta.glob<ImageMetadata>('/src/assets/game/*/thumb.webp', {
  eager: true,
  import: 'default',
});

export function gameFiles(id: string): GameFiles {
  const folder = `/src/assets/game/${id}/`;
  const data = drawingData[`${folder}data.ts`];
  const ink = inkUrls[`${folder}ink.webp`];
  const map = mapUrls[`${folder}map.png`];
  const thumb = thumbImages[`${folder}thumb.webp`];
  if (data == null || ink == null || map == null || thumb == null) {
    throw new MissingGameFilesError(id);
  }
  return { colorCount: shownColorNumbers(data.palette, data.regions).size, ink, map, thumb };
}

export type GameFiles = { colorCount: number; ink: string; map: string; thumb: ImageMetadata };
