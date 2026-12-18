import type { SavedProgress } from '#source/paint-progress';
import { savedText, saveText } from '#scripts/browser-storage';

const PROGRESS_STORAGE_KEY = 'natal-colorido:jogo';

export function loadProgress(): ProgressBook {
  try {
    return JSON.parse(savedText(PROGRESS_STORAGE_KEY) ?? '{}') as ProgressBook;
  } catch {
    return {};
  }
}

export function saveDrawingProgress(id: string, progress: DrawingProgress): boolean {
  return saveText(PROGRESS_STORAGE_KEY, JSON.stringify({ ...loadProgress(), [id]: progress }));
}

export type DrawingProgress = ProgressDetails & SavedProgress;

export type ProgressBook = Readonly<Record<string, DrawingProgress | undefined>>;

type ProgressDetails = {
  lastPaintedAt: number;
  spentInMilliseconds: number;
  thumbnailUrl: string | null;
};
