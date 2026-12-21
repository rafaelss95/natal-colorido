export class MissingGameFilesError extends Error {
  constructor(drawing: string) {
    super(`The game has no files for the drawing ${drawing}.`);
    this.name = 'MissingGameFilesError';
  }
}
