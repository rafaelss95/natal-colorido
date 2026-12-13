import type { DrawingData } from '#source/drawing-data';

const dataLoaders = import.meta.glob<DrawingData>('/src/assets/game/*/data.ts', {
  import: 'drawingData',
});

export function loadGameData(id: string): Promise<DrawingData> {
  const loader = dataLoaders[`/src/assets/game/${id}/data.ts`];
  if (loader == null) {
    throw new Error(`Missing game data for ${id}`);
  }
  return loader();
}
