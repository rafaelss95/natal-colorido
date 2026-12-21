import type { DrawingProgress } from '#source/paint-progress';
import { savedText, saveText } from '#scripts/browser-storage';
import { isRecord, jsonValue } from '#source/json-values';
import { drawingProgressOf } from '#source/paint-progress';

const PROGRESS_STORAGE_KEY = 'natal-colorido:jogo';

export function loadProgress(): ProgressBook {
  const saved = jsonValue(savedText(PROGRESS_STORAGE_KEY) ?? '{}');
  const book: Record<string, DrawingProgress> = {};
  for (const [id, value] of Object.entries(isRecord(saved) ? saved : {})) {
    const progress = drawingProgressOf(value);
    if (progress == null) {
      continue;
    }
    book[id] = progress;
  }
  return book;
}

export function saveDrawingProgress(id: string, progress: DrawingProgress): boolean {
  return saveText(PROGRESS_STORAGE_KEY, JSON.stringify({ ...loadProgress(), [id]: progress }));
}

export type ProgressBook = Readonly<Record<string, DrawingProgress | undefined>>;
