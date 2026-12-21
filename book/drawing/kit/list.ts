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
  const result: ItemPair<T>[] = [];
  for (let index = 1; index < items.length; index += 1) {
    result.push([itemAt(items, index - 1), itemAt(items, index)]);
  }
  return result;
}

export type ItemPair<T> = readonly [T, T];
