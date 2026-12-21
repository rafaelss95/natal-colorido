export class RestlessPageError extends Error {
  constructor(screenshotCount: number) {
    super(`The page kept changing over ${String(screenshotCount)} screenshots.`);
    this.name = 'RestlessPageError';
  }
}
