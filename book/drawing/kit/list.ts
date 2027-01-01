export function cycleItem<T>(items: ReadonlyArray<T>, index: number): T {
  return itemAt(items, index % items.length);
}

export function itemAt<T>(items: ReadonlyArray<T>, index: number): T {
  const item = items.at(index);
  if (item == null) {
    throw new RangeError(`The list has no item at index ${String(index)}.`);
  }
  return item;
}

export function pairs<T>(items: ReadonlyArray<T>): ReadonlyArray<ItemPair<T>> {
  const neighbors: ItemPair<T>[] = [];
  for (let index = 1; index < items.length; index += 1) {
    neighbors.push([itemAt(items, index - 1), itemAt(items, index)]);
  }
  return neighbors;
}

export type ItemPair<T> = readonly [T, T];
