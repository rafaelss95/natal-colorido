import { requiredElement } from '#scripts/elements.ts';

const previewGallery = requiredElement<HTMLElement>('[data-part="preview-gallery"]');
const previewTabs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="preview-tab"]')];
const previewOverlays = [
  ...document.querySelectorAll<HTMLElement>('[data-part="preview-overlay"]'),
];

function prepareColorPages(): void {
  previewGallery.toggleAttribute('data-color-ready', true);
}

function setPreviewMode(mode: string): void {
  previewGallery.dataset.mode = mode;
  for (const tab of previewTabs) {
    tab.setAttribute('aria-selected', String(tab.dataset.mode === mode));
  }
  for (const overlay of previewOverlays) {
    overlay.setAttribute('aria-hidden', String(mode !== 'color'));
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
