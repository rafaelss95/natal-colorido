import { expect, test } from 'vitest';
import { colorPoseSvg, colorPoseUrl, linePoseUrl } from '#build/crispim-mail-assets';
import { SpriteName } from '#drawing/sprites/sprite';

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
  expect(colorPoseUrl(assets, SpriteName.RUBI_SITTING)).toBe('file:///work/poses/rubi-sitting.svg');
  expect(linePoseUrl(assets, 'crispim/ringing-bell')).toBe(
    'file:///book/originals/sheet/crispim/ringing-bell.svg',
  );
});
