const selectionAttributes = ['aria-pressed', 'aria-selected'] as const;
const selectedSegmentSelector = '[aria-pressed="true"], [aria-selected="true"]';

function placePill(control: HTMLElement, pill: HTMLElement): void {
  const selected = control.querySelector<HTMLElement>(selectedSegmentSelector);
  if (selected == null || selected.offsetWidth === 0) {
    return;
  }
  pill.style.setProperty('--pill-left', `${String(selected.offsetLeft)}px`);
  pill.style.setProperty('--pill-width', `${String(selected.offsetWidth)}px`);
  if (pill.dataset.placed != null) {
    return;
  }
  pill.getBoundingClientRect();
  pill.toggleAttribute('data-placed', true);
}

for (const control of document.querySelectorAll<HTMLElement>('[data-part="segmented-control"]')) {
  const pill = control.querySelector<HTMLElement>('[data-part="segmented-pill"]');
  if (pill == null) {
    continue;
  }
  const place = (): void => {
    placePill(control, pill);
  };
  const resizeObserver = new ResizeObserver(place);
  for (const segment of control.querySelectorAll('button')) {
    resizeObserver.observe(segment);
  }
  new MutationObserver(place).observe(control, {
    attributeFilter: [...selectionAttributes],
    subtree: true,
  });
}
