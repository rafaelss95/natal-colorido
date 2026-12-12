import { expect, test } from 'vitest';
import { greetingCardCount, greetingCardPages } from '#build/greeting-cards';
import { escapeHtml } from '#build/html-text';
import { bookCopy } from '#source/copy';
import { DrawingLevel, gameDrawings } from '#source/game-drawings';

const CARD_COUNT = 16;
const CAST_MINIMUM_COUNT = 12;
const COLUMN_COUNT = 2;
const DETAILED_STAR_COUNT = 2;
const LEVEL_CARD_COUNT = 8;
const MAXIMUM_CHARACTER_CARD_COUNT = 3;
const PAGE_CARD_COUNT = 4;
const SIMPLE_STAR_COUNT = 1;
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

function allCards(): ReadonlyArray<CardSummary> {
  return greetingCardPages(assets).flatMap(({ content }) => cardSummaries(content));
}

function cardSummaries(content: string): ReadonlyArray<CardSummary> {
  return content
    .split('<div class="greeting-card" ')
    .slice(1)
    .map((html) => {
      const [, characters = '', level = ''] =
        /^data-characters="(?<characters>[a-z -]+)" data-level="(?<level>[a-z]+)"/u.exec(html) ??
        [];
      const [, source = ''] = /(?:href|src)="(?<source>file:[^"]+)"/u.exec(html) ?? [];
      const [, greeting = ''] =
        /<p class="greeting-text">(?<greeting>[^<]+)<\/p>/u.exec(html) ?? [];
      const [crop = source] = /<svg class="page-crop"[^>]*><svg[^>]*>/u.exec(html) ?? [];
      return {
        characters: characters.split(' '),
        crop,
        greeting,
        html,
        level,
        source,
        sourceLevel: drawingLevel(source),
        starCount: html.match(/class="level-star"/gu)?.length ?? 0,
      };
    });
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

function drawingLevel(source: string): string {
  const [, drawingId = ''] = /\/book\/art\/(?<drawingId>[a-z-]+)\.svg$/u.exec(source) ?? [];
  return gameDrawings.find(({ id }) => id === drawingId)?.level ?? '';
}

function isApprovedLineArt(source: string): boolean {
  const isLineArt =
    /^file:\/\/\/book\/(?:originals\/sheet\/[a-z]+-\d{2}|art\/[a-z-]+)\.svg$/u.test(source) &&
    !source.endsWith('-color.svg');
  return isLineArt && !rejectedPoses.some((pose) => source.endsWith(`/${pose}.svg`));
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
  level: string;
  source: string;
  sourceLevel: string;
  starCount: number;
};
