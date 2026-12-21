import { GAME_PATH } from '#source/game-drawings';

const pageNames = new Map([
  ['/', 'store'],
  ['/privacidade/', 'privacy page'],
  [GAME_PATH, 'game'],
]);

export function pageName(address: string): string {
  const [path = '', fragment = ''] = address.split('#');
  const name = pageNames.get(path) ?? 'page';
  return fragment.length === 0 ? name : `${name} opened on ${fragment}`;
}
