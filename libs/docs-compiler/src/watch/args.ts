/**
 * What the `daff-docs-compiler` command line asks for.
 */
export interface DaffDocsCliArgs {
  command: 'build' | 'watch';
  /**
   * The path of the config file, if one was given.
   */
  config?: string;
  /**
   * The folder to write the docs to, instead of the `outDir` of the config, if one was given.
   */
  outDir?: string;
  /**
   * Whether to skip the Open Graph images. Only for `build`.
   */
  skipOgImages?: boolean;
  /**
   * Whether to build the docs even if they are up to date.
   */
  force?: boolean;
}

/**
 * How to use the `daff-docs-compiler` command.
 */
export const DAFF_DOCS_CLI_USAGE = `Usage: daff-docs-compiler <build|watch> [--config <file>] [--out-dir <dir>] [--skip-og-images] [--force]

Commands:
  build   Compile the docs once, then render the Open Graph images if the config has openGraph.
          The docs are not compiled again if they are up to date.
  watch   Compile the docs, then compile again when a source file changes.

Options:
  --config <file>    The config file. Defaults to docs.config.ts, docs.config.mjs, or docs.config.js.
  --out-dir <dir>    The output folder, instead of the outDir of the config.
  --skip-og-images   Don't render the Open Graph images. Only for build.
  --force            Compile the docs even if they are up to date.`;

const COMMANDS: Array<DaffDocsCliArgs['command']> = ['build', 'watch'];

/**
 * Reads the value of an option, given as the next argument or after an equals sign.
 * Returns the value and how many arguments it took, or `null` if the argument is another option.
 */
const optionValue = (name: string, rest: ReadonlyArray<string>, i: number, missing: string): [string, number] | null => {
  const arg = rest[i];
  if (arg === name) {
    const value = rest[i + 1];
    if (!value || value.startsWith('--')) {
      throw new Error(missing);
    }
    return [value, 2];
  }
  if (arg.startsWith(`${name}=`)) {
    const value = arg.slice(name.length + 1);
    if (!value) {
      throw new Error(missing);
    }
    return [value, 1];
  }
  return null;
};

/**
 * Parses the arguments of the `daff-docs-compiler` command, without the `node` and script paths.
 * Throws an error that says what is wrong if the arguments aren't valid.
 */
export const daffDocsParseCliArgs = (argv: ReadonlyArray<string>): DaffDocsCliArgs => {
  const [command, ...rest] = argv;
  if (!COMMANDS.includes(<DaffDocsCliArgs['command']>command)) {
    throw new Error(command ? `Unknown command: ${command}` : 'Missing command');
  }

  const args: DaffDocsCliArgs = { command: <DaffDocsCliArgs['command']>command };
  for (let i = 0; i < rest.length;) {
    const config = optionValue('--config', rest, i, '--config needs a file');
    const outDir = config ? null : optionValue('--out-dir', rest, i, '--out-dir needs a folder');
    if (config) {
      args.config = config[0];
      i += config[1];
    } else if (outDir) {
      args.outDir = outDir[0];
      i += outDir[1];
    } else if (rest[i] === '--skip-og-images' && args.command === 'build') {
      args.skipOgImages = true;
      i++;
    } else if (rest[i] === '--force') {
      args.force = true;
      i++;
    } else {
      throw new Error(`Unknown argument: ${rest[i]}`);
    }
  }
  return args;
};
