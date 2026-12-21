export class EmptyRegionError extends Error {
  constructor() {
    super('A region has no pixels to sample.');
    this.name = 'EmptyRegionError';
  }
}
