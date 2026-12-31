import type { Page } from '@playwright/test';

export async function openEveryDialog(page: Page): Promise<void> {
  await page.getByRole('dialog', { includeHidden: true }).evaluateAll(async (dialogs) => {
    for (const dialog of dialogs) {
      if (!(dialog instanceof HTMLDialogElement)) {
        continue;
      }
      dialog.showModal();
    }
    await document.fonts.ready;
  });
}
