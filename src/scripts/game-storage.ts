const progressStorageKey = 'natal-colorido:jogo';

export function loadProgress(): ProgressBook {
  try {
    const text = localStorage.getItem(progressStorageKey);
    return text == null ? {} : (JSON.parse(text) as ProgressBook);
  } catch {
    return {};
  }
}

export function saveDrawingProgress(id: string, progress: DrawingProgress): boolean {
  try {
    localStorage.setItem(progressStorageKey, JSON.stringify({ ...loadProgress(), [id]: progress }));
    return true;
  } catch {
    return false;
  }
}

export type DrawingProgress = {
  freeColors: ReadonlyArray<RegionColor>;
  lastPaintedAt: number;
  numberColors: ReadonlyArray<RegionColor>;
  paintedRatio: number;
  spentInMilliseconds: number;
  thumbnailUrl: string | null;
};

export type ProgressBook = Readonly<Record<string, DrawingProgress | undefined>>;

type RegionColor = readonly [number, number];
