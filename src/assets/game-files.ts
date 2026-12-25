import type { DrawingData } from '#source/drawing-data';
import { shownColorNumbers } from '#source/drawing-data';
import { MissingGameFilesError } from '#source/errors/missing-game-files-error';

const drawingData = import.meta.glob<DrawingData>('/src/assets/game/*/data.ts', {
  eager: true,
  import: 'drawingData',
});
const inkUrls = import.meta.glob<string>('/src/assets/game/*/lines.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const mapUrls = import.meta.glob<string>('/src/assets/game/*/map.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const thumbnailUrls = import.meta.glob<string>('/src/assets/game/*/thumbnail.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});

export function gameFiles(id: string): GameFiles {
  const folder = `/src/assets/game/${id}/`;
  const data = drawingData[`${folder}data.ts`];
  const ink = inkUrls[`${folder}lines.webp`];
  const map = mapUrls[`${folder}map.webp`];
  const thumbnail = thumbnailUrls[`${folder}thumbnail.webp`];
  if (data == null || ink == null || map == null || thumbnail == null) {
    throw new MissingGameFilesError(id);
  }
  return { colorCount: shownColorNumbers(data.palette, data.regions).size, ink, map, thumbnail };
}

export type GameFiles = { colorCount: number; ink: string; map: string; thumbnail: string };
