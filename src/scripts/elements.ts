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

export function setText(element: HTMLElement, text: string): boolean {
  if (element.textContent === text) {
    return false;
  }
  element.textContent = text;
  return true;
}

export function pixelNumber(text: string): number {
  return Number(text.replace(/px$/u, ''));
}

export function pixels(value: number): string {
  return `${String(value)}px`;
}

export class MissingElementError extends Error {
  constructor(selector: string) {
    super(`The page has no element of the expected kind at ${selector}.`);
    this.name = 'MissingElementError';
  }
}

type ElementKind<T extends Element> = abstract new () => T;
