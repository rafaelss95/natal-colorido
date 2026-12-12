import { expect, test } from 'vitest';
import { copyHtml, escapeHtml } from '#build/html-text';
import { letterPose, letterToCrispimPages } from '#build/letter-to-crispim';
import { bookCopy } from '#source/copy';

const PROMPT_COUNT = 4;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

function letterContent(): string {
  const [page] = letterToCrispimPages(assets);
  return page?.content ?? '';
}

test('fills one page with the letter the child writes to Crispim', () => {
  const [page, ...otherPages] = letterToCrispimPages(assets);
  expect(otherPages).toHaveLength(0);
  expect(page?.title).toBe(bookCopy.text.crispimMailLetterPageTitle);
  expect(page?.content).toMatch(/^<div class="letter">/u);
});

test('asks for the name, the age, and a few short answers, with a box to draw', () => {
  const content = letterContent();
  for (const text of [
    bookCopy.text.crispimMailLetterGreeting,
    bookCopy.text.crispimMailLetterName,
    bookCopy.text.crispimMailLetterLiked,
    bookCopy.text.crispimMailLetterLearned,
    bookCopy.text.crispimMailLetterWish,
    bookCopy.text.crispimMailLetterDrawing,
  ]) {
    expect(content).toContain(escapeHtml(text));
  }
  expect(content).toContain(
    copyHtml(bookCopy.text.crispimMailLetterAge, { age: '<span class="age-blank"></span>' }),
  );
  expect(content.match(/class="prompt"/gu)).toHaveLength(PROMPT_COUNT);
  expect(content).toContain('class="drawing-box"');
});

test('prints in black and white with an original line pose of Crispim to paint', () => {
  const content = letterContent();
  expect(letterPose).toMatch(/^crispim-0[234789]$/u);
  expect(content).toContain(`src="file:///book/originals/sheet/${letterPose}.svg"`);
  expect(content).not.toContain('/work/poses/');
});
