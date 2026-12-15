export function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (element == null) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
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
