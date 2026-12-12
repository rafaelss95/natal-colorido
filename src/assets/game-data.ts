import type { DrawingData } from '#source/drawing-data.ts';

const dataLoaders = import.meta.glob<DrawingData>('/src/assets/game/*.ts', {
  import: 'drawingData',
});

export function loadGameData(id: string): Promise<DrawingData> {
  const loader = dataLoaders[`/src/assets/game/${id}.ts`];
  if (loader == null) {
    throw new Error(`Missing game data for ${id}`);
  }
  return loader();
}
