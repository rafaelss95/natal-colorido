const panelStorageKey = 'natal-colorido:painel';
const progressStorageKey = 'natal-colorido:jogo';

export function loadIsPanelCollapsed(): boolean {
  try {
    return localStorage.getItem(panelStorageKey) === 'collapsed';
  } catch {
    return false;
  }
}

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

export function saveIsPanelCollapsed(isCollapsed: boolean): void {
  try {
    if (isCollapsed) {
      localStorage.setItem(panelStorageKey, 'collapsed');
      return;
    }
    localStorage.removeItem(panelStorageKey);
  } catch {
    // The choice simply stays for this visit when storage is unavailable.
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
