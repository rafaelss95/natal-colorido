import { expect, test } from 'vitest';
import { videoCaptionText } from '#source/video-caption.ts';

const VIDEO_LENGTH_IN_SECONDS = 73;

test('the caption covers the whole video in one cue', () => {
  expect(videoCaptionText('A teddy bear gets painted.', VIDEO_LENGTH_IN_SECONDS)).toBe(
    'WEBVTT\n\n00:00.000 --> 01:13.000\nA teddy bear gets painted.\n',
  );
});
