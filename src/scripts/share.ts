import { requiredElement, setText } from "#scripts/elements.ts";

const COPIED_DURATION_IN_MILLISECONDS = 2000;
const share = requiredElement<HTMLElement>('[data-part="share"]');
const copyButton = requiredElement<HTMLButtonElement>('[data-part="share-copy"]');
const announcement = requiredElement<HTMLElement>('[data-part="share-announcement"]');
const shareUrl = share.dataset.shareUrl ?? globalThis.location.origin;
let copyCount = 0;
function restoreTooltip(): void {
  copyButton.toggleAttribute("data-tooltip-dismissed", false);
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
    copyButton.toggleAttribute("data-tooltip-dismissed", copyButton.matches(":hover, :focus"));
    copyButton.toggleAttribute("data-tooltip-shown", false);
    setText(announcement, "");
  }, COPIED_DURATION_IN_MILLISECONDS);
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
