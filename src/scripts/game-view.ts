import { requiredElement } from '#scripts/elements.ts';

enum GestureKind {
  PAN = 'pan',
  PINCH = 'pinch',
  STILL = 'still',
  TAP = 'tap',
}

const BAR_SPACE_IN_PIXELS = 64;
const HALF_NUMBER = 0.5;
const BUTTON_ZOOM_FACTOR_NUMBER = 1.5;
const CONTROLS_SPACE_IN_PIXELS = 58;
const GLIDE_DURATION_IN_MILLISECONDS = 320;
const MAXIMUM_SCALE_NUMBER = 6;
const PAGE_RATIO_NUMBER = 1.25;
const PANNING_DISTANCE_IN_PIXELS = 10;
const SNAP_SCALE_NUMBER = 1.01;
const SHEET_PADDING_IN_PIXELS = 16;
const SIDE_SPACE_IN_PIXELS = 200;
const TITLE_GAP_IN_PIXELS = 8;
const TITLE_SPACE_IN_PIXELS = 36;
const WHEEL_ZOOM_FACTOR_NUMBER = 1.15;
const reducedMotionPreference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const stage = requiredElement<HTMLElement>('[data-part="game-stage"]');
const sheet = requiredElement<HTMLElement>('[data-part="game-sheet"]');
const title = requiredElement<HTMLElement>('[data-part="game-title"]');
const fitButton = requiredElement<HTMLButtonElement>('[data-part="game-zoom-fit"]');
const pointers = new Map<number, Point>();
const tapListeners: TapListener[] = [];
const view: View = { left: 0, scale: 1, top: 0 };
const timers: ViewTimers = {};
let gesture: Gesture | null = null;

export function fitSheet(): void {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const controlsSpace = CONTROLS_SPACE_IN_PIXELS * zoomRoomRatio();
  const room = (top: number): number =>
    Math.min(
      height - top - controlsSpace - TITLE_SPACE_IN_PIXELS,
      (width - SHEET_PADDING_IN_PIXELS - SHEET_PADDING_IN_PIXELS) * PAGE_RATIO_NUMBER,
    );
  let top = SHEET_PADDING_IN_PIXELS * HALF_NUMBER;
  let sheetHeight = room(top);
  if ((width - sheetHeight / PAGE_RATIO_NUMBER) * HALF_NUMBER < SIDE_SPACE_IN_PIXELS) {
    top = BAR_SPACE_IN_PIXELS;
    sheetHeight = room(top);
  }
  const sheetWidth = sheetHeight / PAGE_RATIO_NUMBER;
  sheet.style.width = `${String(sheetWidth)}px`;
  sheet.style.height = `${String(sheetHeight)}px`;
  const free = height - top - controlsSpace - TITLE_SPACE_IN_PIXELS - sheetHeight;
  view.scale = 1;
  view.left = (width - sheetWidth) * HALF_NUMBER;
  view.top = top + Math.max(0, free * HALF_NUMBER);
  title.style.top = `${String(view.top + sheetHeight + TITLE_GAP_IN_PIXELS)}px`;
  stage.style.setProperty('--sheet-gap', `${String(height - view.top - sheetHeight)}px`);
  applyView();
}

function zoomRoomRatio(): number {
  const text = getComputedStyle(stage).getPropertyValue('--zoom-room-ratio').trim();
  return text.length === 0 ? 1 : Number(text);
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
  sheet.style.transform = `translate(${String(view.left)}px, ${String(view.top)}px) scale(${String(view.scale)})`;
  fitButton.disabled = view.scale <= 1;
  title.toggleAttribute('data-away', view.scale > 1);
}

function stageCenter(): Point {
  return { left: stage.clientWidth * HALF_NUMBER, top: stage.clientHeight * HALF_NUMBER };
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
  zoomAround(BUTTON_ZOOM_FACTOR_NUMBER, stageCenter());
});
requiredElement<HTMLButtonElement>('[data-part="game-zoom-out"]').addEventListener('click', () => {
  glideSheet();
  zoomAround(1 / BUTTON_ZOOM_FACTOR_NUMBER, stageCenter());
});
fitButton.addEventListener('click', () => {
  glideSheet();
  fitSheet();
});
new ResizeObserver(() => {
  if (stage.closest('[hidden]') == null) {
    fitSheet();
  }
}).observe(stage);

type Gesture = PinchGesture | PointerGesture;

type PinchGesture = { center: Point; distance: number; kind: GestureKind.PINCH; view: View };

type Point = { left: number; top: number };

type PointerGesture = { kind: Exclude<GestureKind, GestureKind.PINCH>; start: Point; view: View };

type TapListener = (point: Point) => void;

type View = { left: number; scale: number; top: number };

type ViewTimers = { glide?: ReturnType<typeof globalThis.setTimeout> };
