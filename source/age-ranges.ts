const detailedDrawings = { maximum: 8, minimum: 5 } as const;
const simpleDrawings = { maximum: 4, minimum: 2 } as const;
export const ageRangesInYears = {
  book: { maximum: detailedDrawings.maximum, minimum: simpleDrawings.minimum },
  detailedDrawings,
  paintByNumber: { minimum: 4 },
  simpleDrawings,
} as const;
