import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import { MissingElementError } from '#source/errors/missing-element-error';

const PIXEL_UNIT_PATTERN = /px$/u;
const motionQuery = matchMedia('(prefers-reduced-motion: no-preference)');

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
  return !motionQuery.matches;
}

export function pixelNumber(text: string): number {
  return numberOrNull(text.replace(PIXEL_UNIT_PATTERN, '')) ?? 0;
}

export function pixels(value: number): string {
  return `${String(value)}px`;
}

type ElementKind<T extends Element> = abstract new () => T;
