import { expect, test } from 'vitest';
import { greetingCardCount, greetingCardPages } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import { bookCopy } from '#source/copy';

const CARD_COUNT = 16;
const COLUMN_COUNT = 2;
const FRIEND_CARD_MINIMUM_COUNT = 7;
const MAXIMUM_CHARACTER_CARD_COUNT = 3;
const PAGE_CARD_COUNT = 4;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;
const mainCharacters = ['algodao', 'crispim', 'rubi'] as const;
const rejectedPoses = [
  'crispim-01',
  'crispim-03',
  'crispim-04',
  'crispim-05',
  'crispim-06',
  'rubi-08',
] as const;

function allCardsHtml(): string {
  return greetingCardPages(assets)
    .map(({ content }) => content)
    .join('');
}

function cardArtSources(content: string): ReadonlyArray<string> {
  return Array.from(
    content.matchAll(/(?:href|src)="(?<source>file:[^"]+)"/gu),
    (match) => match.groups?.source ?? '',
  );
}

function cardCharacters(content: string): ReadonlyArray<string> {
  return Array.from(
    content.matchAll(/class="greeting-card" data-character="(?<character>[a-z]+)"/gu),
    (match) => match.groups?.character ?? '',
  );
}

function characterCounts(characters: ReadonlyArray<string>): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const character of characters) {
    counts.set(character, (counts.get(character) ?? 0) + 1);
  }
  return counts;
}

function isApprovedLineArt(source: string): boolean {
  const isLineArt =
    /^file:\/\/\/book\/(?:originals\/sheet\/[a-z]+-\d{2}|art\/[a-z-]+)\.svg$/u.test(source) &&
    !source.endsWith('-color.svg');
  return isLineArt && !rejectedPoses.some((pose) => source.endsWith(`/${pose}.svg`));
}

function isMainCharacter(character: string): boolean {
  return mainCharacters.some((main) => main === character);
}

test('lays out sixteen cards, four on each page', () => {
  const pages = greetingCardPages(assets);
  expect(greetingCardCount).toBe(CARD_COUNT);
  expect(pages).toHaveLength(CARD_COUNT / PAGE_CARD_COUNT);
  for (const { content, title } of pages) {
    expect(content.match(/class="greeting-card"/gu)).toHaveLength(PAGE_CARD_COUNT);
    expect(title).toBe(bookCopy.text.crispimMailColoringPageTitle);
  }
});

test('draws each card from its own approved line pose or line art page with its own greeting', () => {
  const html = allCardsHtml();
  const sources = cardArtSources(html);
  const greetings = Array.from(
    html.matchAll(/<p class="greeting-text">(?<greeting>[^<]+)<\/p>/gu),
    (match) => match.groups?.greeting,
  );
  expect(sources).toHaveLength(CARD_COUNT);
  expect(new Set(greetings).size).toBe(CARD_COUNT);
  expect(sources.filter((source) => !isApprovedLineArt(source))).toEqual([]);
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailGreetingHoHoHo));
  expect(html).toContain(escapeHtml(bookCopy.text.crispimMailGreetingNewYear));
});

test('uses each line pose and each page crop once', () => {
  const html = allCardsHtml();
  const crops = Array.from(
    html.matchAll(/<svg class="page-crop"[^>]*><svg[^>]*>/gu),
    ([crop]) => crop,
  );
  const poses = cardArtSources(html).filter((source) => source.includes('/originals/sheet/'));
  expect(new Set(crops).size).toBe(crops.length);
  expect(new Set(poses).size).toBe(poses.length);
  expect(crops.length + poses.length).toBe(CARD_COUNT);
});

test('spreads the whole cast over the cards, with no character on more than three', () => {
  const characters = cardCharacters(allCardsHtml());
  const counts = characterCounts(characters);
  expect(characters).toHaveLength(CARD_COUNT);
  expect(Math.max(...counts.values())).toBeLessThanOrEqual(MAXIMUM_CHARACTER_CARD_COUNT);
  expect(mainCharacters.every((character) => counts.has(character))).toBe(true);
  expect(
    characters.filter((character) => !isMainCharacter(character)).length,
  ).toBeGreaterThanOrEqual(FRIEND_CARD_MINIMUM_COUNT);
});

test('keeps the two cards of each column on a page with different characters', () => {
  for (const { content } of greetingCardPages(assets)) {
    const characters = cardCharacters(content);
    for (let index = 0; index + COLUMN_COUNT < characters.length; index += 1) {
      expect(characters[index]).not.toBe(characters[index + COLUMN_COUNT]);
    }
  }
});
