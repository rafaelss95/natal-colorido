import type { DrawingData } from '#source/drawing-data';
import { MissingGameFilesError } from '#source/errors/missing-game-files-error';

const dataLoaders = import.meta.glob<DrawingData>('/src/assets/game/*/data.ts', {
  import: 'drawingData',
});

export function loadGameData(id: string): Promise<DrawingData> {
  const loader = dataLoaders[`/src/assets/game/${id}/data.ts`];
  if (loader == null) {
    throw new MissingGameFilesError(id);
  }
  return loader();
}
