import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const DESKTOP_WIDTH_IN_PIXELS = 1440;
const LAPTOP_WIDTH_IN_PIXELS = 1100;
const NARROW_DESKTOP_WIDTH_IN_PIXELS = 1280;
const PHONE_WIDTH_IN_PIXELS = 390;
const SMALL_LAPTOP_WIDTH_IN_PIXELS = 1024;
const SMALL_TABLET_WIDTH_IN_PIXELS = 640;
const TABLET_WIDTH_IN_PIXELS = 820;
const TOLERANCE_IN_PIXELS = 1;
const cardThresholds: CardThresholds = {
  minimumHeightInPixels: 100,
  minimumRadiusInPixels: 12,
  minimumWidthInPixels: 140,
};
const viewportWidthsInPixels = [
  PHONE_WIDTH_IN_PIXELS,
  SMALL_TABLET_WIDTH_IN_PIXELS,
  TABLET_WIDTH_IN_PIXELS,
  SMALL_LAPTOP_WIDTH_IN_PIXELS,
  LAPTOP_WIDTH_IN_PIXELS,
  NARROW_DESKTOP_WIDTH_IN_PIXELS,
  DESKTOP_WIDTH_IN_PIXELS,
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each width itself');

test.use({ reducedMotion: 'reduce' });

test('cards side by side line up at the top and the bottom at every width', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  const problems: string[] = [];
  for (const width of viewportWidthsInPixels) {
    await page.setViewportSize({ height: 900, width });
    for (const problem of await misalignedColumns(page)) {
      problems.push(`${String(width)}px: ${problem}`);
    }
  }
  expect(problems).toEqual([]);
});

async function misalignedColumns(page: Page): Promise<ReadonlyArray<string>> {
  const { cards, headings } = await page.evaluate(sectionBoxes, cardThresholds);
  const columnHeadings = headings.filter(
    (heading) =>
      cards.some((card) => isSideBySide(heading, card)) &&
      cards.some((card) => isRightBelow(heading, card)),
  );
  const boxes = [cards, columnHeadings].flat();
  const problems: string[] = [];
  for (const cluster of groups(boxes, isSideBySide)) {
    const columns = groups(cluster, sharesColumn).map((column) => columnExtent(column));
    const [first, ...others] = columns;
    if (first == null) {
      continue;
    }
    for (const other of others) {
      const isAligned =
        Math.abs(first.top - other.top) <= TOLERANCE_IN_PIXELS &&
        Math.abs(first.bottom - other.bottom) <= TOLERANCE_IN_PIXELS;
      if (isAligned) {
        continue;
      }
      problems.push(`${describe(first)} and ${describe(other)} do not line up`);
    }
  }
  return problems;
}

function sectionBoxes(thresholds: CardThresholds): SectionBoxes {
  const scroller = document.querySelector('[data-part="scroll-root"]');
  const scrollOffset = scroller?.scrollTop ?? 0;
  const sections = [...document.querySelectorAll('main > section')];
  const candidates = [...document.querySelectorAll<HTMLElement>('main section *')].filter(
    (element) => {
      if (!element.checkVisibility()) {
        return false;
      }
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const hasSurface =
        style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
        style.backgroundImage !== 'none' ||
        style.boxShadow !== 'none';
      const isLarge =
        Number(style.borderTopLeftRadius.replace('px', '')) >= thresholds.minimumRadiusInPixels &&
        box.height >= thresholds.minimumHeightInPixels &&
        box.width >= thresholds.minimumWidthInPixels;
      return hasSurface && isLarge && element.closest('[aria-hidden="true"]') == null;
    },
  );
  const cards = candidates.filter(
    (card) => !candidates.some((other) => other !== card && other.contains(card)),
  );
  const headings = [
    ...document.querySelectorAll<HTMLElement>('main section [data-part="section-heading"]'),
  ];
  const measure = (element: HTMLElement): CardBox => {
    const box = element.getBoundingClientRect();
    const section = element.closest('section');
    return {
      bottom: box.bottom + scrollOffset,
      label:
        element.className.split(' ').find((name) => !name.startsWith('astro-')) ?? element.tagName,
      left: box.left,
      right: box.right,
      sectionNumber: section == null ? -1 : sections.indexOf(section),
      top: box.top + scrollOffset,
    };
  };
  return {
    cards: cards.map((card) => measure(card)),
    headings: headings.map((heading) => measure(heading)),
  };
}

function columnExtent(column: ReadonlyArray<CardBox>): ColumnExtent {
  return {
    bottom: Math.max(...column.map((box) => box.bottom)),
    labels: column.map((box) => box.label),
    top: Math.min(...column.map((box) => box.top)),
  };
}

function describe(column: ColumnExtent): string {
  return `${column.labels.join(' + ')} (${column.top.toFixed(0)} to ${column.bottom.toFixed(0)})`;
}

function groups(
  boxes: ReadonlyArray<CardBox>,
  isLinked: (one: CardBox, other: CardBox) => boolean,
): ReadonlyArray<ReadonlyArray<CardBox>> {
  const result: CardBox[][] = [];
  for (const box of boxes) {
    const linked = result.filter((group) => group.some((member) => isLinked(member, box)));
    const merged = [...linked.flat(), box];
    for (const group of linked) {
      result.splice(result.indexOf(group), 1);
    }
    result.push(merged);
  }
  return result;
}

function isRightBelow(heading: CardBox, card: CardBox): boolean {
  return (
    heading.sectionNumber === card.sectionNumber &&
    sharesColumn(heading, card) &&
    card.top >= heading.bottom - TOLERANCE_IN_PIXELS
  );
}

function isSideBySide(one: CardBox, other: CardBox): boolean {
  const isApart =
    one.right <= other.left + TOLERANCE_IN_PIXELS || other.right <= one.left + TOLERANCE_IN_PIXELS;
  const overlap = Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top);
  return one.sectionNumber === other.sectionNumber && isApart && overlap > TOLERANCE_IN_PIXELS;
}

function sharesColumn(one: CardBox, other: CardBox): boolean {
  return Math.min(one.right, other.right) - Math.max(one.left, other.left) > TOLERANCE_IN_PIXELS;
}

type CardBox = {
  bottom: number;
  label: string;
  left: number;
  right: number;
  sectionNumber: number;
  top: number;
};

type CardThresholds = {
  minimumHeightInPixels: number;
  minimumRadiusInPixels: number;
  minimumWidthInPixels: number;
};

type ColumnExtent = { bottom: number; labels: ReadonlyArray<string>; top: number };

type SectionBoxes = { cards: ReadonlyArray<CardBox>; headings: ReadonlyArray<CardBox> };
