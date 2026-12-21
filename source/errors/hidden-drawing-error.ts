export class HiddenDrawingError extends Error {
  constructor() {
    super('The drawing is not on screen.');
    this.name = 'HiddenDrawingError';
  }
}
