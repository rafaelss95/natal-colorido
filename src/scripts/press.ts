const MAXIMUM_SCALE_DROP_NUMBER = 0.06;
const PRESS_DEPTH_IN_PIXELS = 8;
const PRESS_DURATION_IN_MILLISECONDS = 300;
const PRESS_LOWEST_POINT_NUMBER = 0.35;
const PRESS_TARGETS = 'a[href], button, summary, [role="button"]';
const reducedMotionPreference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

function pressTarget(target: EventTarget | null): HTMLElement | null {
  const element = target instanceof Element ? target.closest(PRESS_TARGETS) : null;
  return element instanceof HTMLElement ? element : null;
}

function press(element: HTMLElement | null): void {
  if (
    element == null ||
    reducedMotionPreference.matches ||
    element.dataset.press === 'own' ||
    element.matches(':disabled')
  ) {
    return;
  }
  const { height, width } = element.getBoundingClientRect();
  const drop = Math.min(
    MAXIMUM_SCALE_DROP_NUMBER,
    PRESS_DEPTH_IN_PIXELS / Math.max(width, height, 1),
  );
  element.animate(
    [
      { scale: '1' },
      { offset: PRESS_LOWEST_POINT_NUMBER, scale: String(1 - drop) },
      { scale: '1' },
    ],
    { duration: PRESS_DURATION_IN_MILLISECONDS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
}

document.addEventListener(
  'pointerdown',
  (event) => {
    press(pressTarget(event.target));
  },
  { passive: true },
);
document.addEventListener('keydown', (event) => {
  if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) {
    return;
  }
  press(pressTarget(document.activeElement));
});
document.addEventListener('touchstart', () => null, { passive: true });
