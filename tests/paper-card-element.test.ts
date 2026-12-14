import { expect, test } from 'vitest';
import { PaperCardElement, paperCardTags } from '#source/paper-card-element';

test('a paper card is a button or a plain block', () => {
  expect(Object.values(PaperCardElement)).toEqual(['button', 'div']);
});

test('a paper card that is a button holds only phrasing tags', () => {
  expect(paperCardTags(PaperCardElement.BUTTON)).toEqual({
    block: 'span',
    caption: 'span',
    card: 'button',
    type: 'button',
  });
});

test('a paper card that is a block keeps a paragraph caption and no button type', () => {
  expect(paperCardTags(PaperCardElement.DIV)).toEqual({
    block: 'div',
    caption: 'p',
    card: 'div',
    type: null,
  });
});
