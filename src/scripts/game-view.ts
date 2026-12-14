import { pixelNumber, pixels, requiredElement } from '#scripts/elements';
import { copy } from '#source/copy';

enum GestureKind {
  PAN = 'pan',
  PINCH = 'pinch',
  STILL = 'still',
  TAP = 'tap',
}

const BAR_SPACE_IN_PIXELS = 64;
const HALF_NUMBER = 0.5;
const BUTTON_ZOOM_FACTOR_NUMBER = 1.5;
const CARD_TOOLBAR_HEIGHT_IN_PIXELS = 48;
const CONTROLS_SPACE_IN_PIXELS = 58;
const GLIDE_DURATION_IN_MILLISECONDS = 320;
const MAXIMUM_FIT_PASS_COUNT = 3;
const MAXIMUM_SCALE_NUMBER = 6;
const PAGE_RATIO_NUMBER = 1.25;
const PANNING_DISTANCE_IN_PIXELS = 10;
const SNAP_SCALE_NUMBER = 1.01;
const SHEET_PADDING_IN_PIXELS = 16;
const MAXIMUM_SWATCH_DOT_IN_PIXELS = 42;
const MINIMUM_SWATCH_DOT_IN_PIXELS = 32;
const SWATCH_RAIL_PADDING_IN_PIXELS = 20;
const SWATCH_ROOM_IN_PIXELS = 12;
const SIDE_SPACE_IN_PIXELS = 200;
const TITLE_GAP_IN_PIXELS = 8;
const TITLE_SPACE_IN_PIXELS = BAR_SPACE_IN_PIXELS;
const WHEEL_ZOOM_FACTOR_NUMBER = 1.15;
const ZOOM_TIP_GAP_IN_PIXELS = 8;
const reducedMotionPreference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const painting = requiredElement<HTMLElement>('[data-part="game-painting"]');
const rail = requiredElement<HTMLElement>('[data-part="game-panel"]');
const numberSwatches = requiredElement<HTMLElement>('[data-part="game-number-swatches"]');
const freeSwatches = requiredElement<HTMLElement>('[data-part="game-free-swatches"]');
const stage = requiredElement<HTMLElement>('[data-part="game-stage"]');
const sheet = requiredElement<HTMLElement>('[data-part="game-sheet"]');
const title = requiredElement<HTMLElement>('[data-part="game-title"]');
const fitButton = requiredElement<HTMLButtonElement>('[data-part="game-zoom-fit"]');
const zoomOutButton = requiredElement<HTMLButtonElement>('[data-part="game-zoom-out"]');
const zoomButtons = [
  ...document.querySelectorAll<HTMLButtonElement>('[data-part="game-zoom"] button'),
];
const fitted: Box = { height: 0, left: 0, top: 0, width: 0 };
const pointers = new Map<number, Point>();
const tapListeners: TapListener[] = [];
const view: View = { left: 0, scale: 1, top: 0 };
const timers: ViewTimers = {};
let gesture: Gesture | null = null;
let isCardLayout = false;

export function fitSheet(): void {
  const cardRatio = layoutRatio('--card-layout-ratio', 0);
  isCardLayout = cardRatio > 0;
  let railWidth = rail.offsetWidth * cardRatio;
  for (let passCount = 0; passCount < MAXIMUM_FIT_PASS_COUNT; passCount += 1) {
    placeSheet(cardRatio, railWidth);
    if (isCardLayout) {
      sizeSwatches(fitted.height);
    }
    const measuredWidth = rail.offsetWidth * cardRatio;
    if (measuredWidth === railWidth) {
      break;
    }
    railWidth = measuredWidth;
  }
  for (const button of zoomButtons) {
    placeZoomTip(button);
  }
  view.scale = 1;
  view.left = fitted.left;
  view.top = fitted.top;
  applyView();
}

function placeZoomTip(button: HTMLButtonElement): void {
  const isBelow = isCardLayout && !button.hidden;
  button.classList.toggle('tooltip-above', !isCardLayout);
  if (!isBelow) {
    button.classList.remove('tooltip-end', 'tooltip-start');
    button.style.removeProperty('--tooltip-shift');
    return;
  }
  const buttonBox = button.getBoundingClientRect();
  const tipWidth = pixelNumber(getComputedStyle(button, '::after').width);
  const drawingRight = stage.getBoundingClientRect().left + fitted.left + fitted.width;
  const tipLeft = Math.max(
    buttonBox.left,
    rail.getBoundingClientRect().right + ZOOM_TIP_GAP_IN_PIXELS,
  );
  const isPastDrawing = tipLeft + tipWidth > drawingRight;
  button.classList.toggle('tooltip-end', isPastDrawing);
  button.classList.toggle('tooltip-start', !isPastDrawing);
  button.style.setProperty('--tooltip-shift', pixels(isPastDrawing ? 0 : tipLeft - buttonBox.left));
}

function placeSheet(cardRatio: number, railWidth: number): void {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const toolbarHeight = CARD_TOOLBAR_HEIGHT_IN_PIXELS * cardRatio;
  const barRatio = layoutRatio('--bar-room-ratio', 1);
  const bottomSpace =
    CONTROLS_SPACE_IN_PIXELS * layoutRatio('--zoom-room-ratio', 1) +
    (barRatio > 0 ? TITLE_SPACE_IN_PIXELS : SHEET_PADDING_IN_PIXELS * HALF_NUMBER);
  const room = (top: number): number =>
    Math.min(
      height - top - toolbarHeight - bottomSpace,
      (width - SHEET_PADDING_IN_PIXELS - SHEET_PADDING_IN_PIXELS - railWidth) * PAGE_RATIO_NUMBER,
    );
  let top = SHEET_PADDING_IN_PIXELS * HALF_NUMBER;
  let sheetHeight = room(top);
  const sideSpace = (width - railWidth - sheetHeight / PAGE_RATIO_NUMBER) * HALF_NUMBER;
  if (barRatio > 0 && (cardRatio > 0 || sideSpace < SIDE_SPACE_IN_PIXELS)) {
    top = BAR_SPACE_IN_PIXELS;
    sheetHeight = room(top);
  }
  const sheetWidth = sheetHeight / PAGE_RATIO_NUMBER;
  const free = height - top - toolbarHeight - bottomSpace - sheetHeight;
  fitted.height = sheetHeight;
  fitted.left = (width - sheetWidth - railWidth) * HALF_NUMBER + railWidth;
  fitted.top = top + toolbarHeight + Math.max(0, free * HALF_NUMBER);
  fitted.width = sheetWidth;
  sheet.style.width = pixels(sheetWidth);
  sheet.style.height = pixels(sheetHeight);
  title.style.top = pixels(fitted.top + sheetHeight + TITLE_GAP_IN_PIXELS);
  painting.style.setProperty('--fit-height', pixels(fitted.height));
  painting.style.setProperty('--fit-left', pixels(fitted.left));
  painting.style.setProperty('--fit-top', pixels(fitted.top));
  painting.style.setProperty('--fit-width', pixels(fitted.width));
  painting.style.setProperty('--rail-width', pixels(railWidth));
  painting.style.setProperty('--toolbar-height', pixels(toolbarHeight));
  stage.style.setProperty('--sheet-gap', pixels(height - fitted.top - sheetHeight));
}

function sizeSwatches(railHeight: number): void {
  const room = railHeight - SWATCH_RAIL_PADDING_IN_PIXELS;
  const numberCount = Math.max(1, numberSwatches.children.length);
  const dotSize = Math.min(
    MAXIMUM_SWATCH_DOT_IN_PIXELS,
    Math.max(MINIMUM_SWATCH_DOT_IN_PIXELS, room / numberCount - SWATCH_ROOM_IN_PIXELS),
  );
  const rowCount = Math.max(1, Math.floor(room / (dotSize + SWATCH_ROOM_IN_PIXELS)));
  const swatchGroups = [numberSwatches, freeSwatches] as const;
  let columnCount = 1;
  for (const swatches of swatchGroups) {
    columnCount = Math.max(columnCount, Math.ceil(swatches.children.length / rowCount));
  }
  for (const swatches of swatchGroups) {
    const balancedRowCount = Math.max(1, Math.ceil(swatches.children.length / columnCount));
    swatches.style.setProperty('--swatch-row-count', String(balancedRowCount));
  }
  painting.style.setProperty('--swatch-dot-size', pixels(dotSize));
}

function layoutRatio(name: string, fallback: number): number {
  const text = getComputedStyle(stage).getPropertyValue(name).trim();
  return text.length === 0 ? fallback : Number(text);
}

function glideSheet(): void {
  if (reducedMotionPreference.matches) {
    return;
  }
  sheet.toggleAttribute('data-gliding', true);
  globalThis.clearTimeout(timers.glide);
  timers.glide = globalThis.setTimeout(() => {
    sheet.toggleAttribute('data-gliding', false);
  }, GLIDE_DURATION_IN_MILLISECONDS);
}

export function onSheetTap(listener: TapListener): void {
  tapListeners.push(listener);
}

function zoomAround(factor: number, center: Point): void {
  const next = Math.min(MAXIMUM_SCALE_NUMBER, Math.max(1, view.scale * factor));
  const ratio = next / view.scale;
  view.left = center.left - (center.left - view.left) * ratio;
  view.top = center.top - (center.top - view.top) * ratio;
  view.scale = next;
  if (next === 1) {
    fitSheet();
    return;
  }
  applyView();
}

function applyView(): void {
  const frameLeft = isCardLayout ? fitted.left : 0;
  const frameTop = isCardLayout ? fitted.top : 0;
  sheet.style.transform = `translate(${pixels(view.left - frameLeft)}, ${pixels(view.top - frameTop)}) scale(${String(view.scale)})`;
  showZoomedOutState(fitButton, copy.text.gameZoomFit);
  showZoomedOutState(zoomOutButton, copy.text.gameZoomOut);
  title.toggleAttribute('data-away', view.scale > 1);
}

function showZoomedOutState(button: HTMLButtonElement, label: string): void {
  button.disabled = view.scale <= 1;
  button.dataset.tooltip = button.disabled ? copy.text.gameZoomFitHint : label;
}

function sheetCenter(): Point {
  return {
    left: fitted.left + fitted.width * HALF_NUMBER,
    top: fitted.top + fitted.height * HALF_NUMBER,
  };
}

function startGesture(event: PointerEvent): void {
  if (event.target instanceof Element && event.target.closest('.zoom, .stage-bar') != null) {
    return;
  }
  sheet.toggleAttribute('data-gliding', false);
  stage.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { left: event.clientX, top: event.clientY });
  const bounds = stage.getBoundingClientRect();
  const [first, second] = [...pointers.values()];
  if (first != null && second == null) {
    gesture = { kind: GestureKind.TAP, start: first, view: { ...view } };
    return;
  }
  if (first == null || second == null) {
    return;
  }
  gesture = {
    center: {
      left: (first.left + second.left) * HALF_NUMBER - bounds.left,
      top: (first.top + second.top) * HALF_NUMBER - bounds.top,
    },
    distance: Math.hypot(first.left - second.left, first.top - second.top),
    kind: GestureKind.PINCH,
    view: { ...view },
  };
}

function moveGesture(event: PointerEvent): void {
  if (!pointers.has(event.pointerId) || gesture == null) {
    return;
  }
  pointers.set(event.pointerId, { left: event.clientX, top: event.clientY });
  const [first, second] = [...pointers.values()];
  if (gesture.kind === GestureKind.PINCH && first != null && second != null) {
    const spread = Math.hypot(first.left - second.left, first.top - second.top) / gesture.distance;
    const next = Math.min(MAXIMUM_SCALE_NUMBER, Math.max(1, gesture.view.scale * spread));
    const ratio = next / gesture.view.scale;
    view.scale = next;
    view.left = gesture.center.left - (gesture.center.left - gesture.view.left) * ratio;
    view.top = gesture.center.top - (gesture.center.top - gesture.view.top) * ratio;
    applyView();
    return;
  }
  if (gesture.kind === GestureKind.PINCH) {
    return;
  }
  const deltaX = event.clientX - gesture.start.left;
  const deltaY = event.clientY - gesture.start.top;
  if (gesture.kind === GestureKind.TAP && Math.hypot(deltaX, deltaY) > PANNING_DISTANCE_IN_PIXELS) {
    gesture = { ...gesture, kind: view.scale > 1 ? GestureKind.PAN : GestureKind.STILL };
  }
  if (gesture.kind === GestureKind.PAN) {
    view.left = gesture.view.left + deltaX;
    view.top = gesture.view.top + deltaY;
    applyView();
  }
}

function endGesture(event: PointerEvent): void {
  if (!pointers.has(event.pointerId)) {
    return;
  }
  pointers.delete(event.pointerId);
  const isTap = gesture?.kind === GestureKind.TAP && pointers.size === 0;
  if (isTap) {
    for (const listener of tapListeners) {
      listener({ left: event.clientX, top: event.clientY });
    }
  }
  if (pointers.size > 0) {
    gesture = {
      kind: GestureKind.STILL,
      start: { left: event.clientX, top: event.clientY },
      view: { ...view },
    };
    return;
  }
  gesture = null;
  if (view.scale !== 1 && view.scale <= SNAP_SCALE_NUMBER) {
    glideSheet();
    fitSheet();
  }
}

stage.addEventListener('pointerdown', startGesture);
stage.addEventListener('pointermove', moveGesture);
stage.addEventListener('pointerup', endGesture);
stage.addEventListener('pointercancel', (event) => {
  pointers.delete(event.pointerId);
  gesture = null;
});
stage.addEventListener(
  'wheel',
  (event) => {
    event.preventDefault();
    const bounds = stage.getBoundingClientRect();
    glideSheet();
    zoomAround(event.deltaY < 0 ? WHEEL_ZOOM_FACTOR_NUMBER : 1 / WHEEL_ZOOM_FACTOR_NUMBER, {
      left: event.clientX - bounds.left,
      top: event.clientY - bounds.top,
    });
  },
  { passive: false },
);
requiredElement<HTMLButtonElement>('[data-part="game-zoom-in"]').addEventListener('click', () => {
  glideSheet();
  zoomAround(BUTTON_ZOOM_FACTOR_NUMBER, sheetCenter());
});
zoomOutButton.addEventListener('click', () => {
  glideSheet();
  zoomAround(1 / BUTTON_ZOOM_FACTOR_NUMBER, sheetCenter());
});
fitButton.addEventListener('click', () => {
  glideSheet();
  fitSheet();
});
new MutationObserver((records) => {
  for (const { oldValue, target } of records) {
    if (!(target instanceof HTMLButtonElement) || target.dataset.tooltip === oldValue) {
      continue;
    }
    placeZoomTip(target);
  }
}).observe(requiredElement('[data-part="game-zoom"]'), {
  attributeFilter: ['data-tooltip'],
  attributeOldValue: true,
  subtree: true,
});
new ResizeObserver(() => {
  if (stage.closest('[hidden]') == null) {
    fitSheet();
  }
}).observe(stage);

type Box = { height: number; left: number; top: number; width: number };

type Gesture = PinchGesture | PointerGesture;

type PinchGesture = { center: Point; distance: number; kind: GestureKind.PINCH; view: View };

type Point = { left: number; top: number };

type PointerGesture = { kind: Exclude<GestureKind, GestureKind.PINCH>; start: Point; view: View };

type TapListener = (point: Point) => void;

type View = { left: number; scale: number; top: number };

type ViewTimers = { glide?: ReturnType<typeof globalThis.setTimeout> };
