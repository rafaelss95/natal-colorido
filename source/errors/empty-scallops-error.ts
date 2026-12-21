export class EmptyScallopsError extends Error {
  constructor() {
    super('Scallops need at least one point to follow.');
    this.name = 'EmptyScallopsError';
  }
}
