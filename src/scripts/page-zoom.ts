for (const button of document.querySelectorAll<HTMLButtonElement>('[data-part="page-zoom"]')) {
  const dialog = document.querySelector<HTMLDialogElement>(
    `#${button.getAttribute('aria-controls') ?? ''}`,
  );
  if (dialog == null) {
    continue;
  }
  const colorLayer = dialog.querySelector<HTMLElement>('[data-part="drawing-color"]');
  button.addEventListener('click', () => {
    if (colorLayer != null) {
      colorLayer.hidden = false;
    }
    dialog.showModal();
    dialog.focus();
  });
  dialog.addEventListener('click', (event) => {
    const isBackdrop = event.target === dialog;
    const isClose =
      event.target instanceof Element &&
      event.target.closest('[data-part="page-zoom-close"]') != null;
    if (isBackdrop || isClose) {
      dialog.close();
    }
  });
}
