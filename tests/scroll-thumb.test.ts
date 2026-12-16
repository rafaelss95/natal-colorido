import { expect, test } from 'vitest';
import { scrollThumb } from '#source/scroll-thumb';

const bottomThumb = { offset: 558.2, size: 138.8 };
const LONG_CONTENT_HEIGHT_IN_PIXELS = 40_000;
const MINIMUM_THUMB_SIZE_IN_PIXELS = 36;
const OVERSCROLL_IN_PIXELS = 9000;
const topThumb = { offset: 3, size: 138.8 };
const UNDERSCROLL_IN_PIXELS = -50;
const scrollArea = { contentHeight: 4000, footerHeight: 100, scrollTop: 0, viewportHeight: 800 };

test('starts the thumb at the top of the track', () => {
  expect(scrollThumb(scrollArea)).toStrictEqual(topThumb);
});

test('ends the thumb above the footer', () => {
  expect(scrollThumb({ ...scrollArea, scrollTop: 3200 })).toStrictEqual(bottomThumb);
});

test('keeps a short thumb large enough to see', () => {
  expect(
    scrollThumb({ ...scrollArea, contentHeight: LONG_CONTENT_HEIGHT_IN_PIXELS }),
  ).toHaveProperty('size', MINIMUM_THUMB_SIZE_IN_PIXELS);
});

test('stays at the top when the page bounces past its start', () => {
  expect(scrollThumb({ ...scrollArea, scrollTop: UNDERSCROLL_IN_PIXELS })).toStrictEqual(topThumb);
});

test('stays above the footer when the page bounces past its end', () => {
  expect(scrollThumb({ ...scrollArea, scrollTop: OVERSCROLL_IN_PIXELS })).toStrictEqual(
    bottomThumb,
  );
});

test('has no thumb when the content fits', () => {
  expect(scrollThumb({ ...scrollArea, contentHeight: 800 })).toBeNull();
});

test('has no thumb when the footer fills the screen', () => {
  expect(scrollThumb({ ...scrollArea, footerHeight: 800 })).toBeNull();
});
