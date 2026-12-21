export class MissingAnalysisError extends Error {
  constructor(drawing: string) {
    super(`The drawing ${drawing} has no analysis of its numbers.`);
    this.name = 'MissingAnalysisError';
  }
}
