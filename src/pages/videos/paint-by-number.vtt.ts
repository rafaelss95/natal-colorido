import type { APIRoute } from 'astro';
import { copy } from '#source/copy';
import { videoCaptionText } from '#source/video-caption';

const VIDEO_LENGTH_IN_SECONDS = 13;
export const GET: APIRoute = () =>
  new Response(videoCaptionText(copy.text.paintByNumberVideoCaption, VIDEO_LENGTH_IN_SECONDS), {
    headers: { 'Content-Type': 'text/vtt; charset=utf-8' },
  });
