import { requiredElement } from '#scripts/elements';

const CONFETTI_COUNT = 80;
const CONFETTI_DELAY_IN_SECONDS = 0.8;
const CONFETTI_FALL_SHARE_NUMBER = 1.1;
const CONFETTI_LIFETIME_IN_MILLISECONDS = 3600;
const PERCENT_COUNT = 100;
const confettiColors = [
  'var(--cranberry)',
  'var(--gold)',
  'var(--paint-green)',
  'var(--paint-blue)',
  'var(--paint-pink)',
] as const;
const reducedMotionPreference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const confettiTemplate = requiredElement(
  '[data-part="game-confetti-template"]',
  HTMLTemplateElement,
);
const painting = requiredElement('[data-part="game-painting"]', HTMLElement);
const rippleTemplate = requiredElement('[data-part="game-ripple-template"]', HTMLTemplateElement);
const sheet = requiredElement('[data-part="game-sheet"]', HTMLElement);
const stage = requiredElement('[data-part="game-stage"]', HTMLElement);

export function isMotionReduced(): boolean {
  return reducedMotionPreference.matches;
}

export function refreshSheet(): void {
  sheet.toggleAttribute('data-refreshing', false);
  sheet.getBoundingClientRect();
  sheet.toggleAttribute('data-refreshing', true);
}

export function showConfetti(): void {
  if (isMotionReduced()) {
    return;
  }
  const pieces: HTMLElement[] = [];
  for (let index = 0; index < CONFETTI_COUNT; index += 1) {
    const piece = templateElement(confettiTemplate);
    if (piece == null) {
      return;
    }
    piece.style.left = `${String(Math.random() * PERCENT_COUNT)}%`;
    piece.style.setProperty(
      '--fall-distance',
      `${String(globalThis.innerHeight * CONFETTI_FALL_SHARE_NUMBER)}px`,
    );
    piece.style.animationDelay = `${String(Math.random() * CONFETTI_DELAY_IN_SECONDS)}s`;
    piece.style.setProperty(
      '--confetti-color',
      confettiColors[index % confettiColors.length] ?? '',
    );
    pieces.push(piece);
  }
  painting.append(...pieces);
  globalThis.setTimeout(() => {
    for (const piece of pieces) {
      piece.remove();
    }
  }, CONFETTI_LIFETIME_IN_MILLISECONDS);
}

export function showRipple(clientX: number, clientY: number, color: string): void {
  if (isMotionReduced()) {
    return;
  }
  const ripple = templateElement(rippleTemplate);
  if (ripple == null) {
    return;
  }
  const bounds = stage.getBoundingClientRect();
  ripple.style.left = `${String(clientX - bounds.left)}px`;
  ripple.style.top = `${String(clientY - bounds.top)}px`;
  ripple.style.setProperty('--swatch-color', color);
  ripple.addEventListener('animationend', () => {
    ripple.remove();
  });
  stage.append(ripple);
}

export function templateElement(template: HTMLTemplateElement): HTMLElement | null {
  const element = template.content.firstElementChild?.cloneNode(true);
  return element instanceof HTMLElement ? element : null;
}
