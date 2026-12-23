import { requiredElement } from '#scripts/elements';
import { finishes } from '#scripts/promise-outcome';

const COPIED_DURATION_IN_MILLISECONDS = 2000;
const TOOLTIP_FADE_IN_MILLISECONDS = 200;
const share = requiredElement('[data-part="share"]', HTMLElement);
const copyButton = requiredElement('[data-part="share-copy"]', HTMLButtonElement);
const announcement = requiredElement('[data-part="share-announcement"]', HTMLElement);
const SHARE_URL = share.dataset.shareUrl ?? globalThis.location.origin;
let copyCount = 0;
function restoreTooltip(): void {
  copyButton.toggleAttribute('data-tooltip-dismissed', false);
}

function hideCopied(): void {
  copyCount += 1;
  const hiddenCount = copyCount;
  copyButton.toggleAttribute('data-tooltip-dismissed', true);
  copyButton.toggleAttribute('data-tooltip-shown', false);
  announcement.textContent = '';
  if (copyButton.matches(':hover, :focus-visible')) {
    return;
  }
  globalThis.setTimeout(() => {
    if (hiddenCount !== copyCount) {
      return;
    }
    restoreTooltip();
  }, TOOLTIP_FADE_IN_MILLISECONDS);
}

function showCopied(text: string): void {
  copyButton.toggleAttribute('data-tooltip-dismissed', false);
  copyButton.toggleAttribute('data-tooltip-shown', true);
  announcement.textContent = text;
  copyCount += 1;
  const shownCount = copyCount;
  globalThis.setTimeout(() => {
    if (shownCount !== copyCount) {
      return;
    }
    hideCopied();
  }, COPIED_DURATION_IN_MILLISECONDS);
}

function hideCopiedForOtherTooltip(): void {
  if (copyButton.dataset.tooltipShown == null) {
    return;
  }
  hideCopied();
}

for (const element of document.querySelectorAll<HTMLElement>('[data-tooltip]')) {
  if (element === copyButton) {
    continue;
  }
  element.addEventListener('focus', hideCopiedForOtherTooltip);
  element.addEventListener('pointerenter', hideCopiedForOtherTooltip);
}

copyButton.addEventListener('blur', restoreTooltip);
copyButton.addEventListener('pointerleave', restoreTooltip);
copyButton.addEventListener('click', () => {
  void copyShareUrl();
});

async function copyShareUrl(): Promise<void> {
  const isCopied = await finishes(navigator.clipboard.writeText(SHARE_URL));
  showCopied(isCopied ? (copyButton.dataset.tooltipFeedback ?? '') : SHARE_URL);
}
