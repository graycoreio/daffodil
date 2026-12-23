import {
  existsSync,
  globSync,
  readdirSync,
  readFileSync,
} from 'node:fs';
import {
  dirname,
  join,
  parse,
  resolve,
  sep,
} from 'node:path';
import { styleText } from 'node:util';
import ts from 'typescript';

import {
  compareVersions,
  servedVersions,
} from './served-versions.ts';

interface Options {
  platform: string;
  packages: string;
}

const VERSION = /^\d+(\.\d+)*$/;

/**
 * The code of the TypeScript error for an import that does not resolve.
 */
const MODULE_NOT_FOUND = 2307;

/**
 * Lists the versions that a directory has an entry point for.
 */
const versionsIn = (directory: string): Array<string> => existsSync(directory)
  ? readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && VERSION.test(entry.name))
    .map((entry) => entry.name)
    .sort(compareVersions)
  : [];

/**
 * Prints a check that passed, in green with a check mark.
 * The colors of the report are left out when the output is not a terminal or `NO_COLOR` is set.
 */
const pass = (subject: string, status: string): void => {
  process.stdout.write(`${styleText('green', '✔')} ${styleText('bold', subject)}: ${styleText('green', status)}\n`);
};

/**
 * Prints a check that did not run, in yellow with a warning sign.
 */
const unverified = (subject: string, status: string): void => {
  process.stdout.write(`${styleText('yellow', '⚠')} ${styleText('bold', subject)}: ${styleText('yellow', status)}\n`);
};

/**
 * Prints an error, in red with an exclamation mark.
 */
const error = (message: string): void => {
  console.error(styleText('red', `! ${message}`, { stream: process.stderr }));
};

const isInside = (file: string, directory: string): boolean => resolve(file).startsWith(directory + sep);

/**
 * The nx executor behind `nx run @daffodil/tools-drivers:verify`.
 * Verifies that each driver of a platform compiles with the types of every version of the platform that it serves.
 *
 * The packages define what is verified:
 * - A driver is a directory named for a version, in `<package>/driver/<platform>` or `<package>/<platform>`.
 * - The supported versions of the platform are the directories of `platform-types-<platform>`.
 * - A version of the platform gets the closest driver that is not newer than it.
 * - A driver uses the types of the platform through `@daffodil/platform-types-<platform>/auto`.
 *
 * A driver is compiled with its specs, by the `tsconfig.spec.json` of its package.
 * The packages that it imports have to be built.
 */
export default async function verifyDriversExecutor(
  options: Options,
  context: { root: string },
): Promise<{ success: boolean }> {
  const root = context.root;
  const packages = resolve(root, options.packages);
  const typesPackage = `platform-types-${options.platform}`;
  const specifier = `@daffodil/${typesPackage}/auto`;
  const versions = versionsIn(join(packages, typesPackage));
  const formatHost: ts.FormatDiagnosticsHost = {
    getCanonicalFileName: (fileName) => fileName,
    getCurrentDirectory: () => root,
    getNewLine: () => '\n',
  };

  if (!versions.length) {
    error(`${join(options.packages, typesPackage)} has the types of no version of ${options.platform}.`);
    return { success: false };
  }

  let failed = false;
  const fail = (message: string) => {
    failed = true;
    error(message);
  };

  readdirSync(packages).forEach((name) => {
    const drivers = [join(packages, name, 'driver', options.platform), join(packages, name, options.platform)]
      .find((directory) => versionsIn(directory).length);
    if (!drivers) {
      return;
    }
    const label = (driver: string) => `@daffodil/${name} ${driver}`;
    const { served, unserved } = servedVersions(versionsIn(drivers), versions);

    if (unserved.length) {
      fail(`@daffodil/${name}: no driver serves ${options.platform} ${unserved.join(', ')}`);
    }

    const usesTypes = globSync('**/*.ts', { cwd: drivers }).some((file) => readFileSync(join(drivers, file), 'utf-8').includes(specifier));
    if (!usesTypes) {
      unverified(`@daffodil/${name}`, `not verified, does not import ${specifier}`);
      return;
    }

    const configPath = join(packages, name, 'tsconfig.spec.json');
    const config = ts.parseJsonConfigFileContent(ts.readConfigFile(configPath, ts.sys.readFile).config, ts.sys, dirname(configPath), undefined, configPath);
    if (config.errors.length) {
      fail(ts.formatDiagnostics(config.errors, formatHost));
      return;
    }

    Object.entries(served).forEach(([driver, servedByDriver]) => {
      const directory = join(drivers, driver);
      const rootNames = config.fileNames.filter((file) => isInside(file, directory));

      if (!servedByDriver.length) {
        unverified(label(driver), `not verified, serves no supported version of ${options.platform}`);
        return;
      }

      servedByDriver.forEach((version) => {
        const types = join(packages, typesPackage, version, 'src');
        const program = ts.createProgram({
          rootNames,
          options: {
            ...config.options,
            noEmit: true,
            composite: false,
            incremental: false,
            declaration: false,
            declarationMap: false,
            tsBuildInfoFile: undefined,
            rootDir: parse(root).root,
            paths: {
              ...config.options.paths,
              [specifier]: [types],
            },
          },
        });

        if (!program.getSourceFiles().some((file) => isInside(file.fileName, types))) {
          unverified(label(driver), `not verified, does not import ${specifier}`);
          return;
        }

        const diagnostics = ts.getPreEmitDiagnostics(program);
        const notBuilt = [...new Set(diagnostics
          .filter((diagnostic) => diagnostic.code === MODULE_NOT_FOUND)
          .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n').match(/'(@daffodil\/[\w-]+)/)?.[1])
          .filter((dependency) => !!dependency))];
        if (notBuilt.length) {
          fail(`${label(driver)}: build ${notBuilt.join(', ')} first`);
        } else if (diagnostics.length) {
          fail(`${label(driver)}: does not compile with the types of ${options.platform} ${version}\n${ts.formatDiagnostics(diagnostics, formatHost)}`);
        } else {
          pass(label(driver), `compiles with the types of ${options.platform} ${version}`);
        }
      });
    });
  });

  if (failed) {
    error('A driver does not meet the compatibility rule.');
  }
  return { success: !failed };
}
