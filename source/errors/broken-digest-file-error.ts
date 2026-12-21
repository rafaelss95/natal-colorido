export class BrokenDigestFileError extends Error {
  constructor(path: string) {
    super(
      `The digests in ${path} are not a record of texts, so mend the file before the build saves new ones.`,
    );
    this.name = 'BrokenDigestFileError';
  }
}
