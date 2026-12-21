export class MissingPartError extends Error {
  constructor(part: string) {
    super(`The page has no ${part}.`);
    this.name = 'MissingPartError';
  }
}
