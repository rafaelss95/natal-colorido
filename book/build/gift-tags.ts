import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import { colorPoseUrl } from '#build/crispim-mail-assets';
import { nameLinesHtml } from '#build/crispim-mail-page';
import { escapeHtml } from '#build/html-text';
import { castPortraitHtml } from '#build/shared-sheets';
import { SpriteName } from '#drawing/sprites/sprite';
import { bookCopy } from '#source/copy';

const HALF_RATIO = 0.5;
const POINT_FRACTION_DIGIT_COUNT = 1;
const TAG_CORNER_SIZE_IN_PIXELS = 100;
const TAG_CUT_OFFSET_IN_PIXELS = 2;
const TAG_FRAME_OFFSET_IN_PIXELS = 26;
const TAG_HEIGHT_IN_PIXELS = 800;
const TAG_HOLE_RADIUS_IN_PIXELS = 24;
const TAG_HOLE_ROW_IN_PIXELS = 74;
const TAG_RING_RADIUS_IN_PIXELS = 40;
const TAG_WIDTH_IN_PIXELS = 580;
const friendDrawingIds = [
  'teddy',
  'penguin',
  'kitten-gift',
  'elf',
  'igloo',
  'puppy-stocking',
  'fox-forest',
  'nutcracker',
  'gingerbread-house',
] as const;
export const tagPoses = [
  SpriteName.CRISPIM_WALKING_WITH_SACK,
  SpriteName.RUBI_LEAPING,
  SpriteName.ALGODAO_BIRD,
  SpriteName.CRISPIM_RINGING_BELL,
  SpriteName.RUBI_SNIFFING_STAR,
  SpriteName.ALGODAO_ORNAMENT,
  SpriteName.CRISPIM_SLEDDING,
  SpriteName.RUBI_ORNAMENT,
  SpriteName.ALGODAO_STAR,
] as const;
export const GIFT_TAG_COUNT = tagPoses.length + friendDrawingIds.length;

export function giftTagPages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  const poseTags = tagPoses.map((name) =>
    tagHtml(`<img alt="" class="tag-image" src="${colorPoseUrl(assets, name)}">`),
  );
  const friendTags = friendDrawingIds.map((drawingId) =>
    tagHtml(castPortraitHtml(assets, drawingId)),
  );
  return [poseTags, friendTags].map((tags) => ({
    content: `<div class="tag-grid">${tags.join('')}</div>`,
    title: bookCopy.text.crispimMailTagsPageTitle,
  }));
}

export function tagOutlinePath(offset: number): string {
  const corner = TAG_CORNER_SIZE_IN_PIXELS + offset * (Math.SQRT2 - 1);
  const right = TAG_WIDTH_IN_PIXELS - offset;
  const bottom = TAG_HEIGHT_IN_PIXELS - offset;
  const points = [
    { column: corner, row: offset },
    { column: TAG_WIDTH_IN_PIXELS - corner, row: offset },
    { column: right, row: corner },
    { column: right, row: bottom },
    { column: offset, row: bottom },
    { column: offset, row: corner },
  ];
  const coordinates = points.map(
    ({ column, row }) =>
      `${column.toFixed(POINT_FRACTION_DIGIT_COUNT)} ${row.toFixed(POINT_FRACTION_DIGIT_COUNT)}`,
  );
  return `M${coordinates.join(' L')} Z`;
}

function tagHtml(art: string): string {
  const center = String(TAG_WIDTH_IN_PIXELS * HALF_RATIO);
  const row = String(TAG_HOLE_ROW_IN_PIXELS);
  const viewBox = `0 0 ${String(TAG_WIDTH_IN_PIXELS)} ${String(TAG_HEIGHT_IN_PIXELS)}`;
  const shape = `<svg class="fill-parent" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg"><path class="tag-cut" d="${tagOutlinePath(TAG_CUT_OFFSET_IN_PIXELS)}"/><path class="tag-frame" d="${tagOutlinePath(TAG_FRAME_OFFSET_IN_PIXELS)}"/><circle class="tag-ring" cx="${center}" cy="${row}" r="${String(TAG_RING_RADIUS_IN_PIXELS)}"/><circle class="tag-hole" cx="${center}" cy="${row}" r="${String(TAG_HOLE_RADIUS_IN_PIXELS)}"/></svg>`;
  const crispimMailTagTitleHtml = escapeHtml(bookCopy.text.crispimMailTagTitle);
  return `<div class="gift-tag" data-part="gift-tag">${shape}<div class="tag-content"><div class="tag-art">${art}</div><p class="tag-title">${crispimMailTagTitleHtml}</p>${nameLinesHtml()}</div></div>`;
}
