import type { RegionIndex } from '#scripts/game-canvas';
import type { DrawingData } from '#source/drawing-data';
import { PaintMode } from '#source/paint-progress';

export const paintingState: PaintingState = {
  drawing: null,
  freeIndex: 0,
  isPeeking: false,
  mode: PaintMode.BY_NUMBER,
  selectedNumber: 1,
};

export type ActiveDrawing = {
  animating: Set<number>;
  data: DrawingData;
  freeColors: Map<number, number>;
  hasSolution: boolean;
  id: string;
  image: ImageData;
  numberColors: Map<number, number>;
  regions: RegionIndex;
  shownNumbers: ReadonlyMap<number, number>;
  since: number;
  spentInMilliseconds: number;
};

type PaintingState = {
  drawing: ActiveDrawing | null;
  freeIndex: number;
  isPeeking: boolean;
  mode: PaintMode;
  selectedNumber: number;
};
