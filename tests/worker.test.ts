import { expect, test } from 'vitest';
import { GAME_PATH } from '#source/game-drawings';
import worker, { homeRedirect, missingFileResponse } from '#source/worker';

const NOT_FOUND_STATUS_NUMBER = 404;
const REDIRECT_STATUS_NUMBER = 302;

test('a missing page sends the visitor to the home page and keeps the campaign', () => {
  const response = homeRedirect('https://giftshop.example/missing/page?utm_source=ads');
  expect(response.status).toBe(REDIRECT_STATUS_NUMBER);
  expect(response.headers.get('location')).toBe('https://giftshop.example/?utm_source=ads');
});

test('a missing file under .well-known answers not found, so tools do not read the home page', () => {
  const response = missingFileResponse('https://giftshop.example/.well-known/ard.json');
  expect(response.status).toBe(NOT_FOUND_STATUS_NUMBER);
  expect(response.headers.get('location')).toBeNull();
});

test('an unknown drawing returns to the list and keeps the query', async () => {
  const base = `https://giftshop.example${GAME_PATH}`;
  const response = await worker.fetch(new Request(`${base}unknown?from=link`));
  expect(response.status).toBe(REDIRECT_STATUS_NUMBER);
  expect(response.headers.get('location')).toBe(`${base}?from=link`);
});

test('the Worker answers every other request it receives with the redirect', async () => {
  const response = await worker.fetch(new Request('https://giftshop.example/old'));
  expect(response.headers.get('location')).toBe('https://giftshop.example/');
});
