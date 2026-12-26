import type { Rule } from 'eslint';
import {
  existsSync,
  readFileSync,
  statSync,
} from 'node:fs';
import {
  dirname,
  join,
  relative,
  resolve,
  sep,
} from 'node:path';

import {
  createDocumentReader,
  type GraphqlDocument,
} from './documents';
import {
  DEFAULT_ROOT_TYPES,
  parsePlatformTypes,
  type PlatformRootTypes,
  type PlatformSchema,
} from './platform-types';
import { magentoServedVersions } from '../../../versions/magento/served-versions.ts';
import {
  isMagentoVersionString,
  magentoVersionsIn,
} from '../../../versions/magento/versions-in.ts';

/**
 * How a platform names its versions and gives them to the drivers of a package.
 */
interface PlatformVersioning {
  /**
   * Finds the versions of the platform that a directory has a directory for.
   */
  versionsIn: (directory: string) => Array<string>;
  /**
   * Finds the versions of the platform that each driver of a package serves, by the version of the driver.
   */
  servedVersions: (drivers: Array<string>, versions: Array<string>) => Record<string, Array<string>>;
}

/**
 * What the rules know about a platform.
 */
interface PlatformDefinition {
  /**
   * The types that the operations of the platform's schema start on.
   */
  roots: PlatformRootTypes;
  /**
   * How the platform names its versions.
   * A platform without it has the types of one version, and drivers that are not named for a version.
   */
  versioning?: PlatformVersioning;
}

/**
 * The platforms that the rules can check the drivers of.
 */
const PLATFORMS = {
  magento: {
    roots: DEFAULT_ROOT_TYPES,
    versioning: {
      versionsIn: magentoVersionsIn,
      servedVersions: (drivers, versions) => magentoServedVersions(
        drivers.filter(isMagentoVersionString),
        versions.filter(isMagentoVersionString),
      ).served,
    },
  },
  shopify: {
    roots: { ...DEFAULT_ROOT_TYPES, query: 'QueryRoot' },
  },
} satisfies Record<string, PlatformDefinition>;

/**
 * A platform that the rules can check the drivers of.
 */
export type PlatformName = keyof typeof PLATFORMS;

/**
 * The platforms that the rules can check the drivers of, for the schema of the options of a rule.
 */
export const PLATFORM_NAMES = <Array<PlatformName>>Object.keys(PLATFORMS);

/**
 * The options that say where a rule finds the drivers of a platform and the types of the platform.
 */
export interface PlatformOptions {
  /**
   * The platform of the drivers.
   */
  platform: PlatformName;
  /**
   * The path of the directory that has the packages, from the directory that ESLint runs in.
   */
  packages: string;
  /**
   * The npm scope of the packages.
   */
  scope: string;
}

export const PLATFORM_DEFAULTS: PlatformOptions = {
  platform: 'magento',
  packages: 'libs',
  scope: '@daffodil',
};

/**
 * What a rule needs to check the GraphQL documents of a file against the versions of a platform.
 */
export interface Platform {
  /**
   * The directory that the paths of the options are relative to.
   */
  workspace: string;
  /**
   * The directory that has the types of the platform.
   */
  types: string;
  /**
   * The documents of the file.
   */
  documents: Array<GraphqlDocument>;
  /**
   * The reason that the documents of the file cannot be checked, if there is one.
   */
  problem?: string;
  /**
   * The schemas of the platform that the file is checked against.
   * A file of a driver that serves no version that has types is checked against none.
   */
  schemas: Array<PlatformSchemaSource>;
}

/**
 * A schema of a platform that a file is checked against.
 */
export interface PlatformSchemaSource {
  /**
   * The version of the platform that has the schema. A platform that has the types of one version has none.
   */
  version?: string;
  /**
   * Reads the schema.
   */
  read: () => PlatformSchema;
}

const parsed = new Map<string, { modified: number; value: unknown }>();

/**
 * Reads and parses a file, again only when the file has changed.
 * ESLint can run for as long as an editor is open.
 */
export const parseFile = <T>(file: string, parse: (source: string) => T): T => {
  const modified = statSync(file).mtimeMs;
  if (parsed.get(file)?.modified !== modified) {
    parsed.set(file, { modified, value: parse(readFileSync(file, 'utf-8')) });
  }
  return <T>parsed.get(file).value;
};

/**
 * Finds the versions of the platform that a file is checked against.
 * A file of a driver that is named for a version gets the versions that the driver serves.
 * Any other file gets every version.
 */
const versionsFor = (file: string, packages: string, platform: PlatformName, versioning: PlatformVersioning, versions: Array<string>): Array<string> => {
  const [name, ...path] = relative(packages, file).split(sep);
  const base = path[0] === 'driver' ? 2 : 1;
  const drivers = versioning.versionsIn(join(packages, name, ...path.slice(0, base)));
  const driver = path[base];

  return path[base - 1] === platform && drivers.includes(driver)
    ? versioning.servedVersions(drivers, versions)[driver]
    : versions;
};

/**
 * Names where a rule looked for a field, such as `magento 2.4.7, 2.4.8` or `shopify`.
 */
export const describeSchemas = (platform: PlatformName, versions: Array<string | undefined>): string =>
  [platform, versions.filter((version) => version !== undefined).join(', ')].filter(Boolean).join(' ');

/**
 * Finds the directory that the paths of the options are relative to: the closest one, from the directory that ESLint runs in and up, that has the types of the platform.
 * An editor can run ESLint in the directory of a package instead of in the workspace.
 */
const findWorkspace = (cwd: string, options: PlatformOptions): string => {
  for (let directory = cwd; ; directory = dirname(directory)) {
    if (existsSync(resolve(directory, options.packages, `platform-types-${options.platform}`))) {
      return directory;
    }
    if (directory === dirname(directory)) {
      return cwd;
    }
  }
};

/**
 * Reads the GraphQL documents of the file that a rule lints, and finds the schemas of the platform to check them against.
 *
 * - A document is a `gql` template. It is read from source and nothing is run.
 * - The schema of a platform is read from the generated types of `platform-types-<platform>`.
 *   A platform with versions has the types of each in a directory that is named for the version.
 */
export const readPlatform = (context: Rule.RuleContext, options: PlatformOptions): Platform => {
  const workspace = findWorkspace(context.cwd, options);
  const packages = resolve(workspace, options.packages);
  const types = join(packages, `platform-types-${options.platform}`);
  const prefix = options.platform[0].toUpperCase() + options.platform.slice(1);
  const { roots, versioning }: PlatformDefinition = PLATFORMS[options.platform];
  const documents = createDocumentReader(packages, options.scope, new Map([[context.filename, context.sourceCode.text]]))(context.filename);
  const source = (version?: string): PlatformSchemaSource => {
    const file = join(types, ...(version ? [version] : []), 'src', `generated-${options.platform}-types.ts`);
    return { version, read: () => parseFile<PlatformSchema>(file, (contents) => parsePlatformTypes(contents, prefix, roots)) };
  };

  if (!versioning) {
    const file = join(types, 'src', `generated-${options.platform}-types.ts`);
    return {
      workspace,
      types,
      problem: existsSync(file) ? undefined : `${file} does not exist`,
      documents,
      schemas: [source()],
    };
  }

  const typedVersions = versioning.versionsIn(types);
  const missing = existsSync(types)
    ? `${types} has the types of no version of ${options.platform}`
    : `${types} does not exist`;

  return {
    workspace,
    types,
    problem: typedVersions.length ? undefined : missing,
    documents,
    schemas: versionsFor(context.filename, packages, options.platform, versioning, typedVersions).map(source),
  };
};
