import type { RgbColor } from '#build/rgb-color.ts';
import { nearestColorName } from '#build/color-names.ts';
import { hsvColor } from '#build/hsv-color.ts';
import { labDistance } from '#build/lab-color.ts';
import { formatHexColor } from '#build/rgb-color.ts';

const CLUSTER_MATCH_DELTA = 13;
const MAXIMUM_COLOR_COUNT = 12;
const SATURATED_MINIMUM = 40;

export function buildPalette(regions: ReadonlyArray<PaletteRegion>): Palette {
  const largestFirst = regions
    .map((region, index) => ({ index, region }))
    .toSorted((one, other) => other.region.area - one.region.area);
  const clusters: ColorCluster[] = [];
  for (const { index, region } of largestFirst) {
    if (region.isBlank) {
      continue;
    }
    const cluster = clusters.find(
      (candidate) => labDistance(candidate.color, region.color) < CLUSTER_MATCH_DELTA,
    );
    if (cluster == null) {
      clusters.push({ area: region.area, color: region.color, memberIndexes: [index] });
      continue;
    }
    cluster.memberIndexes.push(index);
    cluster.area += region.area;
  }
  while (clusters.length > MAXIMUM_COLOR_COUNT) {
    mergeClosestClusters(clusters);
  }
  const regionNumbers = regions.map(() => 0);
  const entries = clusters.toSorted(compareHues).map((cluster, position) => {
    const number = position + 1;
    for (const memberIndex of cluster.memberIndexes) {
      regionNumbers[memberIndex] = number;
    }
    return { color: formatHexColor(cluster.color), name: nearestColorName(cluster.color), number };
  });
  return { entries, regionNumbers };
}

function compareHues(one: ColorCluster, other: ColorCluster): number {
  const first = hsvColor(one.color);
  const second = hsvColor(other.color);
  const firstGroup = first.saturation > SATURATED_MINIMUM ? 0 : 1;
  const secondGroup = second.saturation > SATURATED_MINIMUM ? 0 : 1;
  return firstGroup - secondGroup || first.hue - second.hue || second.value - first.value;
}

function mergeClosestClusters(clusters: ColorCluster[]): void {
  let closest = { distance: Infinity, oneIndex: 0, otherIndex: 1 };
  for (let oneIndex = 0; oneIndex < clusters.length; oneIndex += 1) {
    for (let otherIndex = oneIndex + 1; otherIndex < clusters.length; otherIndex += 1) {
      const one = clusters[oneIndex];
      const other = clusters[otherIndex];
      if (one == null || other == null) {
        continue;
      }
      const distance = labDistance(one.color, other.color);
      if (distance < closest.distance) {
        closest = { distance, oneIndex, otherIndex };
      }
    }
  }
  const one = clusters[closest.oneIndex];
  const other = clusters[closest.otherIndex];
  if (one == null || other == null) {
    return;
  }
  const [kept, dropped, droppedIndex] =
    one.area >= other.area ? [one, other, closest.otherIndex] : [other, one, closest.oneIndex];
  kept.memberIndexes.push(...dropped.memberIndexes);
  kept.area += dropped.area;
  clusters.splice(droppedIndex, 1);
}

type ColorCluster = { area: number; color: RgbColor; memberIndexes: number[] };

type Palette = { entries: ReadonlyArray<PaletteEntry>; regionNumbers: ReadonlyArray<number> };

export type PaletteEntry = { color: string; name: string; number: number };

type PaletteRegion = { area: number; color: RgbColor; isBlank: boolean };
