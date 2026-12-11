import { requiredElement, setText } from "#scripts/elements.ts";

const STATUS_DURATION_IN_MILLISECONDS = 3000;
const share = requiredElement<HTMLElement>('[data-part="share"]');
const status = requiredElement<HTMLElement>('[data-part="share-status"]');
const shareUrl = share.dataset.shareUrl ?? globalThis.location.origin;
let statusCount = 0;
function showStatus(text: string): void {
  setText(status, text);
  statusCount += 1;
  const shownCount = statusCount;
  globalThis.setTimeout(() => {
    if (shownCount !== statusCount) {
      return;
    }
    setText(status, status.dataset.defaultText ?? "");
  }, STATUS_DURATION_IN_MILLISECONDS);
}

function copyLink(text: string): void {
  navigator.clipboard.writeText(shareUrl).then(
    () => {
      showStatus(text);
    },
    () => {
      showStatus(shareUrl);
    },
  );
}

requiredElement<HTMLButtonElement>('[data-part="share-copy"]').addEventListener("click", () => {
  copyLink(share.dataset.copiedText ?? "");
});
requiredElement<HTMLButtonElement>('[data-part="share-instagram"]').addEventListener(
  "click",
  () => {
    const instagramText = share.dataset.instagramText ?? "";
    if (!("share" in navigator)) {
      copyLink(instagramText);
      return;
    }
    navigator.share({ url: shareUrl }).catch(() => {
      copyLink(instagramText);
    });
  },
);
