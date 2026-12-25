import type { APIRoute, GetStaticPathsResult } from 'astro';
import { readFileSync } from 'node:fs';
import { NUMBERED_BOOK_FILE } from '#source/game-drawings';
import { GAME_KEY } from '#source/game-key';

export function getStaticPaths(): GetStaticPathsResult {
  return [{ params: { key: GAME_KEY } }];
}

export const GET: APIRoute = () =>
  new Response(new Uint8Array(readFileSync(NUMBERED_BOOK_FILE)), {
    headers: { 'Content-Type': 'application/pdf' },
  });
