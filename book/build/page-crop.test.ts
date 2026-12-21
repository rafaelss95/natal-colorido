import { expect, test } from 'vitest';
import { pageCropHtml } from '#build/page-crop';

const assets = { artFolder: '/book/art' } as const;
const page = { height: 900, width: 720 } as const;

test('clips the line art page to the crop box without scaling it', () => {
  const html = pageCropHtml(assets, {
    bottom: 822,
    drawingId: 'teddy',
    left: 172,
    page,
    right: 720,
    top: 108,
  });
  expect(html).toBe(
    '<svg class="page-crop" viewBox="172.0 108.0 548.0 714.0" xmlns="http://www.w3.org/2000/svg"><svg height="714" viewBox="172 108 548 714" width="548" x="172" y="108"><image height="900" href="file:///book/art/teddy.svg" width="720"/></svg></svg>',
  );
});

test('centers a narrow crop in a view at least three tenths of the page wide', () => {
  const html = pageCropHtml(assets, {
    bottom: 847,
    drawingId: 'bunny-snowman',
    left: 114,
    page,
    right: 240,
    top: 609,
  });
  expect(html).toContain('viewBox="69.0 609.0 216.0 238.0"');
  expect(html).toContain(
    '<svg height="238" viewBox="114 609 126 238" width="126" x="114" y="609">',
  );
});
