import { requiredElement } from '#scripts/elements';

const previewGallery = requiredElement<HTMLElement>('[data-part="preview-gallery"]');
const previewTabs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="preview-tab"]')];
const colorLayers = [
  ...previewGallery.querySelectorAll<HTMLElement>('[data-part="drawing-color"]'),
];

function prepareColorPages(): void {
  for (const layer of colorLayers) {
    layer.hidden = false;
  }
}

function setPreviewMode(mode: string): void {
  previewGallery.dataset.mode = mode;
  for (const tab of previewTabs) {
    tab.setAttribute('aria-selected', String(tab.dataset.mode === mode));
  }
  if (mode === 'color') {
    prepareColorPages();
  }
}

for (const tab of previewTabs) {
  tab.addEventListener('click', () => {
    setPreviewMode(tab.dataset.mode ?? 'line');
  });
  if (tab.dataset.mode !== 'color') {
    continue;
  }
  for (const eventName of ['focus', 'pointerenter']) {
    tab.addEventListener(eventName, prepareColorPages);
  }
}
setPreviewMode(previewGallery.dataset.mode ?? 'line');
