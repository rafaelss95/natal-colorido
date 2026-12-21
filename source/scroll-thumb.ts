const MINIMUM_THUMB_SIZE_IN_PIXELS = 36;
const TRACK_INSET_IN_PIXELS = 3;

export function scrollThumb(scrollArea: ScrollArea): ScrollThumb | null {
  const { contentHeight, footerHeight, scrollTop, viewportHeight } = scrollArea;
  const scrollRange = contentHeight - viewportHeight;
  const trackHeight = viewportHeight - footerHeight - TRACK_INSET_IN_PIXELS - TRACK_INSET_IN_PIXELS;
  if (scrollRange <= 0 || trackHeight <= 0) {
    return null;
  }
  const size = Math.min(
    trackHeight,
    Math.max(MINIMUM_THUMB_SIZE_IN_PIXELS, (trackHeight * viewportHeight) / contentHeight),
  );
  const progress = Math.min(1, Math.max(0, scrollTop / scrollRange));
  return { offset: TRACK_INSET_IN_PIXELS + (trackHeight - size) * progress, size };
}

type ScrollArea = {
  contentHeight: number;
  footerHeight: number;
  scrollTop: number;
  viewportHeight: number;
};

type ScrollThumb = { offset: number; size: number };
