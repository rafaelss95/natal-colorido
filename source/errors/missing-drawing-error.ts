export class MissingDrawingError extends Error {
  constructor(drawing: string) {
    super(`The book has no drawing ${drawing}.`);
    this.name = 'MissingDrawingError';
  }
}
