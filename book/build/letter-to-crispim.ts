import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import { linePoseUrl } from '#build/crispim-mail-assets';
import { promptHtml } from '#build/crispim-mail-page';
import { copyHtml, escapeHtml } from '#build/html-text';
import { bookCopy, crispimMailLetterAge } from '#source/copy';

const AGE_BLANK_HTML = '<span class="age-blank"></span>';
const letterPrompts = [
  { extraLineCount: 1, label: bookCopy.text.crispimMailLetterLiked },
  { extraLineCount: 0, label: bookCopy.text.crispimMailLetterLearned },
  { extraLineCount: 1, label: bookCopy.text.crispimMailLetterWish },
] as const;
export const LETTER_POSE = 'crispim/ringing-bell';

export function letterToCrispimPages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  const crispimMailLetterGreetingHtml = escapeHtml(bookCopy.text.crispimMailLetterGreeting);
  const crispimMailLetterAgeHtml = copyHtml(crispimMailLetterAge, AGE_BLANK_HTML);
  const crispimMailLetterDrawingHtml = escapeHtml(bookCopy.text.crispimMailLetterDrawing);
  const namePrompt = promptHtml(bookCopy.text.crispimMailLetterName, 0);
  const prompts = letterPrompts.map(({ extraLineCount, label }) =>
    promptHtml(label, extraLineCount),
  );
  const intro = `<div class="letter-intro"><p class="letter-greeting">${crispimMailLetterGreetingHtml}</p>${namePrompt}<p class="prompt-first prompt-label">${crispimMailLetterAgeHtml}</p></div>`;
  const art = `<div class="letter-art"><img alt="" class="letter-image" src="${linePoseUrl(assets, LETTER_POSE)}"></div>`;
  const drawingBox = `<div class="drawing-box" data-part="drawing-box"><p class="drawing-label">${crispimMailLetterDrawingHtml}</p></div>`;
  return [
    {
      content: `<div class="letter" data-part="letter"><div class="letter-top">${intro}${art}</div><div class="letter-prompts">${prompts.join('')}</div>${drawingBox}</div>`,
      title: bookCopy.text.crispimMailLetterPageTitle,
    },
  ];
}
