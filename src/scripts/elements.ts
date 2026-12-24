import { MissingElementError } from '#source/errors/missing-element-error';

const PIXEL_UNIT_PATTERN = /px$/u;
const reducedMotionPreference = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

export function closestTo(event: Event, selector: string): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
}

export function requiredElement<T extends Element>(selector: string, kind: ElementKind<T>): T {
  const element = document.querySelector(selector);
  if (!(element instanceof kind)) {
    throw new MissingElementError(selector);
  }
  return element;
}

export function isHidden(element: HTMLElement): boolean {
  return element.hidden !== false;
}

export function isMotionReduced(): boolean {
  return reducedMotionPreference.matches;
}

export function pixelNumber(text: string): number {
  return Number(text.replace(PIXEL_UNIT_PATTERN, ''));
}

export function pixels(value: number): string {
  return `${String(value)}px`;
}

type ElementKind<T extends Element> = abstract new () => T;
