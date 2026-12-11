import { prepareBookImages } from "#scripts/book.ts";
import { requiredElement } from "#scripts/elements.ts";

const previewGallery = requiredElement<HTMLElement>('[data-part="preview-gallery"]');
const previewTabs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="preview-tab"]')];
const previewPill = requiredElement<HTMLElement>('[data-part="preview-pill"]');
const previewOverlays = [
  ...document.querySelectorAll<HTMLElement>('[data-part="preview-overlay"]'),
];

function placePreviewPill(): void {
  const selected = previewTabs.find((tab) => tab.getAttribute("aria-selected") === "true");
  if (selected == null) {
    return;
  }
  previewPill.style.left = `${String(selected.offsetLeft)}px`;
  previewPill.style.top = `${String(selected.offsetTop)}px`;
  previewPill.style.width = `${String(selected.offsetWidth)}px`;
  previewPill.style.height = `${String(selected.offsetHeight)}px`;
}

function prepareColorPages(): void {
  previewGallery.toggleAttribute("data-color-ready", true);
  prepareBookImages(true);
}

function setPreviewMode(mode: string): void {
  previewGallery.dataset["mode"] = mode;
  for (const tab of previewTabs) {
    tab.setAttribute("aria-selected", String(tab.dataset["mode"] === mode));
  }
  for (const overlay of previewOverlays) {
    overlay.setAttribute("aria-hidden", String(mode !== "color"));
  }
  placePreviewPill();
  if (mode === "color") {
    prepareColorPages();
    return;
  }
  prepareBookImages();
}

for (const tab of previewTabs) {
  tab.addEventListener("click", () => {
    setPreviewMode(tab.dataset["mode"] ?? "line");
  });
  if (tab.dataset["mode"] !== "color") {
    continue;
  }
  for (const eventName of ["focus", "pointerenter"]) {
    tab.addEventListener(eventName, prepareColorPages);
  }
}
globalThis.addEventListener("resize", placePreviewPill);
setPreviewMode(previewGallery.dataset["mode"] ?? "line");
await document.fonts.ready;
placePreviewPill();
