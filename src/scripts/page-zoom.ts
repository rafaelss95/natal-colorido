for (const button of document.querySelectorAll<HTMLButtonElement>('[data-part="page-zoom"]')) {
  const dialog = document.querySelector<HTMLDialogElement>(
    `#${button.getAttribute('aria-controls') ?? ''}`,
  );
  if (dialog == null) {
    continue;
  }
  button.addEventListener('click', () => {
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
