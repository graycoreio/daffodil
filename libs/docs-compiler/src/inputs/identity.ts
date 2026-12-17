import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { globSync } from 'tinyglobby';
import * as typescript from 'typescript';

import { daffDocsHash } from './inputs';

declare const __filename: string | undefined;

/**
 * What identifies the compiler that runs, for the fingerprint of a build.
 */
export interface DaffDocsCompilerIdentity {
  /**
   * The version in the compiler's `package.json`.
   */
  version: string;
  /**
   * The hash of the code of the compiler: of every bundle in its package, so that the CLI, the API and the builders
   * have the same identity. When it runs from its TypeScript sources, the hash of all of them.
   */
  code: string;
  /**
   * The version of TypeScript that reads the API docs.
   */
  typescript: string;
}

/**
 * Returns the file of this module: the bundle that the compiler runs from, or this source file.
 * A CommonJS bundle has `__filename`. An ESM bundle does not, and `import.meta` can't be in the CommonJS bundle,
 * so the file is taken from the call site.
 */
const moduleFile = (): string | undefined => {
  if (typeof __filename === 'string') {
    return __filename;
  }
  const original = Error.prepareStackTrace;
  try {
    Error.prepareStackTrace = (_, stack) => stack;
    const name = (<Array<NodeJS.CallSite>><unknown>new Error().stack)[0]?.getFileName();
    return name?.startsWith('file:') ? fileURLToPath(name) : name ?? undefined;
  } finally {
    Error.prepareStackTrace = original;
  }
};

/**
 * Finds the `package.json` of the compiler, starting at `from` and going up.
 */
const findPackageJson = (from: string): { version?: string; folder: string } | undefined => {
  for (let folder = from; ; folder = path.dirname(folder)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8'));
      if (packageJson.name === '@daffodil/docs-compiler') {
        return { version: packageJson.version, folder };
      }
    } catch {
      // look in the folder above
    }
    if (path.dirname(folder) === folder) {
      return undefined;
    }
  }
};

let identity: DaffDocsCompilerIdentity | undefined;

/**
 * Returns what identifies the compiler that runs: a compiler that is rebuilt or updated has another identity.
 * Returns `undefined` if the file that the compiler runs from can't be found.
 */
export const daffDocsCompilerIdentity = (): DaffDocsCompilerIdentity | undefined => {
  if (identity) {
    return identity;
  }
  const file = moduleFile();
  if (!file || !fs.existsSync(file)) {
    return undefined;
  }
  const packageJson = findPackageJson(path.dirname(file));
  const hashFiles = (cwd: string, patterns: Array<string>, ignore: Array<string>) =>
    daffDocsHash(globSync(patterns, { cwd, ignore })
      .sort()
      .map((source) => `${source}:${daffDocsHash(fs.readFileSync(path.join(cwd, source)))}`)
      .join('\n'));
  // from the sources, this file is src/inputs/identity.ts and every source file counts
  const code = path.extname(file) === '.ts'
    ? hashFiles(path.resolve(path.dirname(file), '..'), ['**/*.ts'], ['**/*.spec.ts'])
    : packageJson
      ? hashFiles(packageJson.folder, ['**/*.js', '**/*.mjs', '**/*.cjs'], ['**/node_modules/**'])
      : daffDocsHash(fs.readFileSync(file));
  identity = {
    version: packageJson?.version ?? '',
    code,
    typescript: typescript.version,
  };
  return identity;
};
