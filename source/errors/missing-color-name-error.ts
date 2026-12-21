export class MissingColorNameError extends Error {
  constructor(name: string) {
    super(`The color ${name} has no member in ColorName.`);
    this.name = 'MissingColorNameError';
  }
}
