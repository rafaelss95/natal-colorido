import { expect, test } from 'vitest';
import { colorPoseSvg, colorPoseUrl, linePoseUrl } from '#build/gift-kit-assets.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;

test('frames a colored pose with its bounds and names its clip path', () => {
  const svg = colorPoseSvg({
    bounds: { height: 120.004, left: -3.5, top: 10.126, width: 80 },
    color: '<clipPath id="{id}"></clipPath><g clip-path="url(#{id})"></g>',
    line: '',
  });
  expect(svg).toBe(
    '<svg viewBox="-3.50 10.13 80.00 120.00" xmlns="http://www.w3.org/2000/svg"><clipPath id="pose"></clipPath><g clip-path="url(#pose)"></g></svg>\n',
  );
});

test('links colored poses from the work folder and line poses from the originals', () => {
  expect(colorPoseUrl(assets, SpriteName.RUBI_01)).toBe('file:///work/poses/rubi-01.svg');
  expect(linePoseUrl(assets, 'crispim-05')).toBe('file:///book/originals/sheet/crispim-05.svg');
});
