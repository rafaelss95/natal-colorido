import { closestTo, pixelNumber } from '#scripts/elements';

const HALF_RATIO = 0.5;
const LIGHT_BRIGHTNESS_RATIO = 0.6;
const OPAQUE_ALPHA_NUMBER = 128;
const CHANNEL_MAXIMUM_NUMBER = 255;
const RED_WEIGHT_RATIO = 0.299;
const GREEN_WEIGHT_RATIO = 0.587;
const BLUE_WEIGHT_RATIO = 0.114;
const LEFT_SAMPLE_RATIO = 0.25;
const RIGHT_SAMPLE_RATIO = 0.75;
const sampleShares = [LEFT_SAMPLE_RATIO, HALF_RATIO, RIGHT_SAMPLE_RATIO] as const;
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

export function isOverLightBackdrop(box: DOMRect, owner: Element): boolean {
  let lightCount = 0;
  const top = box.top + box.height * HALF_RATIO;
  for (const share of sampleShares) {
    if (!isLightAt(box.left + box.width * share, top, owner)) {
      continue;
    }
    lightCount += 1;
  }
  return lightCount > sampleShares.length * HALF_RATIO;
}

function brightness(color: string): number | null {
  if (probe == null) {
    return null;
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0, alpha = 0] = probe.getImageData(0, 0, 1, 1).data;
  if (alpha < OPAQUE_ALPHA_NUMBER) {
    return null;
  }
  return (
    (red * RED_WEIGHT_RATIO + green * GREEN_WEIGHT_RATIO + blue * BLUE_WEIGHT_RATIO) /
    CHANNEL_MAXIMUM_NUMBER
  );
}

function isLightAt(left: number, top: number, owner: Element): boolean {
  for (const element of document.elementsFromPoint(left, top)) {
    if (owner.contains(element)) {
      continue;
    }
    const value = brightness(getComputedStyle(element).backgroundColor);
    if (value == null) {
      continue;
    }
    return value > LIGHT_BRIGHTNESS_RATIO;
  }
  return false;
}

function markBackdrop(event: Event): void {
  const owner = closestTo(event, '.tooltip');
  if (owner == null) {
    return;
  }
  const tooltip = getComputedStyle(owner, '::after');
  if (tooltip.display === 'none') {
    return;
  }
  const box = owner.getBoundingClientRect();
  const width = pixelNumber(tooltip.width);
  const height = pixelNumber(tooltip.height);
  const left = owner.classList.contains('tooltip-end')
    ? box.right - width
    : box.left + box.width * HALF_RATIO - width * HALF_RATIO;
  const tooltipBox = new DOMRect(left, box.top + pixelNumber(tooltip.top), width, height);
  owner.dataset.tooltipBackdrop = isOverLightBackdrop(tooltipBox, owner) ? 'light' : 'dark';
}

document.addEventListener('focusin', markBackdrop);
document.addEventListener('pointerover', markBackdrop);
