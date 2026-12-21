export class UnknownSpriteError extends Error {
  constructor(name: string) {
    super(`There is no sprite named ${name}.`);
    this.name = 'UnknownSpriteError';
  }
}
