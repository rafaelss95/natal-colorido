import type { SavedProgress } from '#source/paint-progress';

const PROGRESS_STORAGE_KEY = 'natal-colorido:jogo';

export function loadProgress(): ProgressBook {
  try {
    const text = localStorage.getItem(PROGRESS_STORAGE_KEY);
    return text == null ? {} : (JSON.parse(text) as ProgressBook);
  } catch {
    return {};
  }
}

export function saveDrawingProgress(id: string, progress: DrawingProgress): boolean {
  try {
    localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ ...loadProgress(), [id]: progress }),
    );
    return true;
  } catch {
    return false;
  }
}

export type DrawingProgress = ProgressDetails & SavedProgress;

export type ProgressBook = Readonly<Record<string, DrawingProgress | undefined>>;

type ProgressDetails = {
  lastPaintedAt: number;
  spentInMilliseconds: number;
  thumbnailUrl: string | null;
};
