import { expect, test } from 'vitest';
import { GREETING_CARD_COUNT, greetingCardPages } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import { bookCopy } from '#source/copy';
import { DrawingLevel, drawingLevelOf, gameDrawings } from '#source/game-drawings';

const CARD_COUNT = 16;
const CARD_DATA_PATTERN =
  /^data-characters="(?<characters>[a-z -]+)" data-level="(?<level>[a-z]+)"/u;
const CAST_MINIMUM_COUNT = 12;
const COLUMN_COUNT = 2;
const CROP_PATTERN = /<svg class="page-crop"[^>]*><svg[^>]*>/u;
const DETAILED_STAR_COUNT = 2;
const GREETING_PATTERN = /<p class="greeting-text">(?<greeting>[^<]+)<\/p>/u;
const LEVEL_STAR_PATTERN = /class="level-star"/gu;
const LEVEL_CARD_COUNT = 8;
const MAXIMUM_CHARACTER_CARD_COUNT = 3;
const PAGE_CARD_COUNT = 4;
const SIMPLE_STAR_COUNT = 1;
const SOURCE_PATTERN = /(?:href|src)="(?<source>file:[^"]+)"/u;
const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const;
const mainCharacters = ['algodao', 'crispim', 'rubi'] as const;
const WORKSHOP_POSE = 'kneeling-with-gift';

function allCards(): ReadonlyArray<CardSummary> {
  return greetingCardPages(assets).flatMap(({ content }) => cardSummaries(content));
}

function cardSummaries(content: string): ReadonlyArray<CardSummary> {
  return content
    .split('<div class="greeting-card" ')
    .slice(1)
    .map((html) => cardSummary(html));
}

function cardSummary(html: string): CardSummary {
  const [, characters = '', level = ''] = CARD_DATA_PATTERN.exec(html) ?? [];
  const source = firstGroup(SOURCE_PATTERN, html);
  const [crop = source] = CROP_PATTERN.exec(html) ?? [];
  return {
    characters: characters.split(' '),
    crop,
    greeting: firstGroup(GREETING_PATTERN, html),
    html,
    level: drawingLevelOf(level),
    source,
    sourceLevel: drawingLevel(source),
    starCount: html.match(LEVEL_STAR_PATTERN)?.length ?? 0,
  };
}

function firstGroup(pattern: RegExp, text: string): string {
  const [, group = ''] = pattern.exec(text) ?? [];
  return group;
}

function characterCounts(cards: ReadonlyArray<CardSummary>): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const character of cards.flatMap(({ characters }) => characters)) {
    counts.set(character, (counts.get(character) ?? 0) + 1);
  }
  return counts;
}

function columnSharedCharacters(cards: ReadonlyArray<CardSummary>): ReadonlyArray<string> {
  const shared: string[] = [];
  for (const [index, { characters }] of cards.entries()) {
    const lower = cards[index + COLUMN_COUNT]?.characters ?? [];
    shared.push(...characters.filter((character) => lower.includes(character)));
  }
  return shared;
}

function drawingLevel(source: string): DrawingLevel | null {
  const [, drawingId = ''] = /\/book\/art\/(?<drawingId>[a-z-]+)\.svg$/u.exec(source) ?? [];
  return gameDrawings.find(({ id }) => id === drawingId)?.level ?? null;
}

function isApprovedLineArt(source: string): boolean {
  const isLineArt =
    /^file:\/\/\/book\/(?:originals\/sheet\/[a-z]+\/[a-z-]+|art\/[a-z-]+)\.svg$/u.test(source) &&
    !source.endsWith('-color.svg');
  return isLineArt && !source.endsWith(`${WORKSHOP_POSE}.svg`);
}

test('lays out sixteen cards, four on each page', () => {
  const pages = greetingCardPages(assets);
  expect(GREETING_CARD_COUNT).toBe(CARD_COUNT);
  expect(pages).toHaveLength(CARD_COUNT / PAGE_CARD_COUNT);
  for (const { content, title } of pages) {
    expect(content.match(/class="greeting-card"/gu)).toHaveLength(PAGE_CARD_COUNT);
    expect(title).toBe(bookCopy.text.crispimMailColoringPageTitle);
  }
});

test('marks eight simple cards with one star and eight detailed cards with two', () => {
  const cards = allCards();
  const simpleCards = cards.filter(({ level }) => level === DrawingLevel.SIMPLE);
  const detailedCards = cards.filter(({ level }) => level === DrawingLevel.DETAILED);
  expect(simpleCards).toHaveLength(LEVEL_CARD_COUNT);
  expect(detailedCards).toHaveLength(LEVEL_CARD_COUNT);
  expect(simpleCards.every(({ starCount }) => starCount === SIMPLE_STAR_COUNT)).toBe(true);
  expect(detailedCards.every(({ starCount }) => starCount === DETAILED_STAR_COUNT)).toBe(true);
  expect(cards.every(({ html }) => html.includes('class="card-level"'))).toBe(true);
});

test('shows one character on a simple card and a detailed book page scene on a detailed one', () => {
  const cards = allCards();
  const simpleCards = cards.filter(({ level }) => level === DrawingLevel.SIMPLE);
  const detailedCards = cards.filter(({ level }) => level === DrawingLevel.DETAILED);
  expect(simpleCards.every(({ characters }) => characters.length === 1)).toBe(true);
  expect(detailedCards.every(({ sourceLevel }) => sourceLevel === DrawingLevel.DETAILED)).toBe(
    true,
  );
});

test('draws every card from approved line art, each source once, with its own greeting', () => {
  const cards = allCards();
  const greetings = cards.map(({ greeting }) => greeting);
  expect(cards.filter(({ source }) => !isApprovedLineArt(source))).toEqual([]);
  expect(new Set(cards.map(({ crop }) => crop)).size).toBe(CARD_COUNT);
  expect(new Set(greetings).size).toBe(CARD_COUNT);
  expect(greetings).toContain(escapeHtml(bookCopy.text.crispimMailGreetingLetter));
  expect(greetings).toContain(escapeHtml(bookCopy.text.crispimMailGreetingNewYear));
});

test('spreads the whole cast over the cards, with no character on more than three', () => {
  const counts = characterCounts(allCards());
  expect(Math.max(...counts.values())).toBeLessThanOrEqual(MAXIMUM_CHARACTER_CARD_COUNT);
  expect(mainCharacters.every((character) => counts.has(character))).toBe(true);
  expect(counts.size).toBeGreaterThanOrEqual(CAST_MINIMUM_COUNT);
});

test('keeps the two cards of each column on a page free of a shared character', () => {
  for (const { content } of greetingCardPages(assets)) {
    expect(columnSharedCharacters(cardSummaries(content))).toEqual([]);
  }
});

type CardSummary = {
  characters: ReadonlyArray<string>;
  crop: string;
  greeting: string;
  html: string;
  level: DrawingLevel | null;
  source: string;
  sourceLevel: DrawingLevel | null;
  starCount: number;
};
