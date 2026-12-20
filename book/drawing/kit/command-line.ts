const FIRST_SCRIPT_ARGUMENT_INDEX = 2;

export function scriptArguments(): ReadonlyArray<string> {
  return process.argv.slice(FIRST_SCRIPT_ARGUMENT_INDEX);
}
