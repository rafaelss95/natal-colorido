import { expect, test } from 'vitest';
import { GIFT_TAG_COUNT, giftTagPages, tagOutlinePath, tagPoses } from '#build/gift-tags';
import { bookCopy } from '#source/copy';

const FRAME_OFFSET_IN_PIXELS = 10;
const TAG_PAGE_COUNT = 2;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('draws the tag with cut top corners', () => {
  expect(tagOutlinePath(0)).toBe(
    'M100.0 0.0 L480.0 0.0 L580.0 100.0 L580.0 800.0 L0.0 800.0 L0.0 100.0 Z',
  );
});

test('moves the cut corners inward along the diagonal for an inner frame', () => {
  expect(tagOutlinePath(FRAME_OFFSET_IN_PIXELS)).toBe(
    'M104.1 10.0 L475.9 10.0 L570.0 104.1 L570.0 790.0 L10.0 790.0 L10.0 104.1 Z',
  );
});

test('fills one page with the main characters and one with their friends', () => {
  const pages = giftTagPages(assets);
  expect(pages).toHaveLength(TAG_PAGE_COUNT);
  const [poseTags, friendTags] = pages.map(({ content }) => content);
  const [firstPose] = tagPoses;
  expect(poseTags?.match(/class="gift-tag"/gu)).toHaveLength(tagPoses.length);
  expect(poseTags).toContain(`src="file:///work/poses/${firstPose}.svg"`);
  expect(friendTags?.match(/class="cast-portrait"/gu)).toHaveLength(
    GIFT_TAG_COUNT - tagPoses.length,
  );
  expect(friendTags).toContain('src="file:///book/art/teddy-color.svg"');
  expect(pages.every(({ title }) => title === bookCopy.text.crispimMailTagsPageTitle)).toBe(true);
});

test('gives every tag a different character', () => {
  const sources = giftTagPages(assets).flatMap(({ content }) =>
    Array.from(content.matchAll(/src="(?<source>[^"]+)"/gu), (match) => match.groups?.source),
  );
  expect(sources).toHaveLength(GIFT_TAG_COUNT);
  expect(new Set(sources).size).toBe(GIFT_TAG_COUNT);
});
