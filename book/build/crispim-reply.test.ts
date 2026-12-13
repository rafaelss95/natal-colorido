import { expect, test } from 'vitest';
import { writingBlankHtml } from '#build/crispim-mail-page';
import { crispimReplyPages, replyPoses } from '#build/crispim-reply';
import { copyHtml, escapeHtml } from '#build/html-text';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';

const PARENT_BLANK_COUNT = 2;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

function replyContent(): string {
  const [page] = crispimReplyPages(assets);
  return page?.content ?? '';
}

test('prints the reply once, inside a dashed cut line', () => {
  const [page, ...otherPages] = crispimReplyPages(assets);
  expect(otherPages).toHaveLength(0);
  expect(page?.title).toBe(bookCopy.text.crispimMailReplyPageTitle);
  expect(page?.content).toMatch(/^<div class="cut-frame"><div class="reply">/u);
});

test('greets the child by a name the parent writes and leaves two blanks to complete', () => {
  const content = replyContent();
  expect(content).toContain(
    copyHtml(bookCopy.text.crispimMailReplyGreeting, { name: writingBlankHtml }),
  );
  for (const text of [
    bookCopy.text.crispimMailReplyKicker,
    bookCopy.text.crispimMailReplyOpening,
    bookCopy.text.crispimMailReplyGoodDeed,
    bookCopy.text.crispimMailReplyFriends,
    bookCopy.text.crispimMailReplyWish,
    bookCopy.text.crispimMailReplyClosing,
  ]) {
    expect(content).toContain(escapeHtml(text));
  }
  expect(content.match(/class="prompt"/gu)).toHaveLength(PARENT_BLANK_COUNT);
  expect(content).toContain('class="signature"');
});

test('shows Crispim, Rubi, and Algodao in color', () => {
  const content = replyContent();
  expect(replyPoses).toEqual([
    SpriteName.ALGODAO_JUGGLING,
    SpriteName.RUBI_SITTING,
    SpriteName.CRISPIM_WALKING_WITH_SACK,
  ]);
  for (const name of replyPoses) {
    expect(content).toContain(`src="file:///work/poses/${name}.svg"`);
  }
});
