export class HexColorError extends Error {
  constructor(text: string) {
    super(`The text ${text} is not a hex color.`);
    this.name = 'HexColorError';
  }
}
