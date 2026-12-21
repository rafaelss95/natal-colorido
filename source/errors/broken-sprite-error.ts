export class BrokenSpriteError extends Error {
  constructor(name: string) {
    super(`The saved sprite ${name} is missing its bounds or its drawings.`);
    this.name = 'BrokenSpriteError';
  }
}
