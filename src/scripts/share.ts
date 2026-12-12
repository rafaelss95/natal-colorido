import { requiredElement, setText } from "#scripts/elements.ts";

const COPIED_DURATION_IN_MILLISECONDS = 2000;
const TOOLTIP_FADE_IN_MILLISECONDS = 200;
const share = requiredElement<HTMLElement>('[data-part="share"]');
const copyButton = requiredElement<HTMLButtonElement>('[data-part="share-copy"]');
const announcement = requiredElement<HTMLElement>('[data-part="share-announcement"]');
const shareUrl = share.dataset.shareUrl ?? globalThis.location.origin;
let copyCount = 0;
function restoreTooltip(): void {
  copyButton.toggleAttribute("data-tooltip-dismissed", false);
}

function hideCopied(): void {
  copyCount += 1;
  const hiddenCount = copyCount;
  copyButton.toggleAttribute("data-tooltip-dismissed", true);
  copyButton.toggleAttribute("data-tooltip-shown", false);
  setText(announcement, "");
  if (copyButton.matches(":hover, :focus-visible")) {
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
  copyButton.toggleAttribute("data-tooltip-dismissed", false);
  copyButton.toggleAttribute("data-tooltip-shown", true);
  setText(announcement, text);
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

for (const element of document.querySelectorAll<HTMLElement>("[data-tooltip]")) {
  if (element === copyButton) {
    continue;
  }
  element.addEventListener("focus", hideCopiedForOtherTooltip);
  element.addEventListener("pointerenter", hideCopiedForOtherTooltip);
}

copyButton.addEventListener("blur", restoreTooltip);
copyButton.addEventListener("pointerleave", restoreTooltip);
copyButton.addEventListener("click", () => {
  const copiedText = copyButton.dataset.tooltipFeedback ?? "";
  navigator.clipboard.writeText(shareUrl).then(
    () => {
      showCopied(copiedText);
    },
    () => {
      showCopied(shareUrl);
    },
  );
});
