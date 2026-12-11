export function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (element == null) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
}

export function restartState(element: HTMLElement, attribute: string): void {
  element.toggleAttribute(attribute, false);
  element.getBoundingClientRect();
  element.toggleAttribute(attribute, true);
}

export function setText(element: HTMLElement, text: string): boolean {
  if (element.textContent === text) {
    return false;
  }
  element.textContent = text;
  return true;
}
