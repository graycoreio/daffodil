import { isBuiltin } from 'node:module';
import * as path from 'node:path';

import {
  type InstallEntryPoint,
  packageOfModule,
  readInstallEntryPoints,
} from './entry-points';
import type {
  DaffDocInstall,
  DaffDocInstallOption,
  DaffDocInstallPeer,
} from '../../contract';
import { daffDocsReadInput } from '../../inputs/inputs';

/**
 * The fields of a `package.json` that the install data is read from.
 */
interface InstallPackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  exports?: Record<string, unknown>;
}

/**
 * Reads the install data of the packages of a workspace.
 */
export interface InstallReader {
  /**
   * Returns the install data of a package of the workspace, or `undefined` if the workspace has no package of that name.
   */
  read: (name: string) => DaffDocInstall | undefined;
}

/**
 * A segment of an entry point's path that names a version of a platform, such as `2.4.7` or `auto`.
 * The entry points of the versions of one driver are one option.
 */
const VERSION_SEGMENT = /^(\d+(\.\d+)*|auto)$/;

const isTesting = (entryPoint: string): boolean => entryPoint.split('/').includes('testing');

/**
 * Returns the option that an entry point belongs to: its path without its version segments, such as `driver/magento`.
 */
const optionPath = (entryPoint: string): string =>
  entryPoint.split('/').filter((segment) => !VERSION_SEGMENT.test(segment)).join('/');

/**
 * Returns the name that ng-packagr gives an entry point's bundle, such as `daffodil-cart-driver-magento-2.4.7`.
 */
const bundleName = (pkg: string, entryPoint: string): string =>
  [pkg.replace('@', '').replace('/', '-'), ...entryPoint ? [entryPoint.replaceAll('/', '-')] : []].join('-');

/**
 * Returns the strings that an `exports` condition leads to.
 */
const exportTargets = (value: unknown): Array<string> => {
  if (typeof value === 'string') {
    return [value];
  }
  return value && typeof value === 'object' ? Object.values(value).flatMap(exportTargets) : [];
};

const parse = (content: string | undefined): InstallPackageJson | undefined => {
  try {
    return content === undefined ? undefined : JSON.parse(content);
  } catch {
    return undefined;
  }
};

/**
 * Creates a reader of the install data of the packages of a workspace.
 *
 * A package's options are read from its entry points, the folders with an `ng-package.json`:
 * - The main entry point is always installed.
 * - An entry point in `driver/`, with the versions of its platform, is a driver. The `driver` entry point goes with every driver.
 * - Any other entry point is a feature.
 * - A testing entry point, a `testing` folder, goes with the entry point it tests.
 * - An option is left out when its entry points need no package that the main entry point and the peers it requires don't,
 *   since it would change no command.
 *
 * What an entry point needs is the packages that its code imports, and what the entry points of the workspace that it imports need.
 * An entry point whose `exports` conditions lead to another entry point's bundle, such as `driver/magento/auto`, needs what that one needs.
 *
 * @param root the absolute path of the workspace, whose `package.json` has the version ranges and whose `node_modules` has the other packages.
 * @param folders the absolute paths of the workspace's package folders, by package name.
 */
export const createInstallReader = (root: string, folders: ReadonlyMap<string, string>): InstallReader => {
  const packageJsons = new Map<string, InstallPackageJson | undefined>();
  const packageJson = (name: string): InstallPackageJson | undefined => {
    if (!packageJsons.has(name)) {
      const folder = folders.get(name) ?? path.join(root, 'node_modules', name);
      packageJsons.set(name, parse(daffDocsReadInput(path.join(folder, 'package.json'))));
    }
    return packageJsons.get(name);
  };
  const rootJson = parse(daffDocsReadInput(path.join(root, 'package.json')));
  const ranges = { ...rootJson?.devDependencies, ...rootJson?.dependencies };

  const entryPoints = new Map<string, Array<InstallEntryPoint>>();
  const entryPointsOf = (name: string): Array<InstallEntryPoint> => {
    if (!entryPoints.has(name)) {
      entryPoints.set(name, readInstallEntryPoints(<string>folders.get(name)));
    }
    return entryPoints.get(name) ?? [];
  };

  /**
   * Returns the entry point of a workspace package that a module is in: the longest entry point path that the module's path starts with.
   */
  const entryPointOfModule = (name: string, module: string): string => {
    const subpath = module.slice(name.length + 1);
    return entryPointsOf(name)
      .map((entryPoint) => entryPoint.path)
      .filter((entryPoint) => entryPoint === '' || subpath === entryPoint || subpath.startsWith(`${entryPoint}/`))
      .sort((a, b) => b.length - a.length)[0] ?? '';
  };

  /**
   * Returns the entry points of the same package whose bundles an entry point's `exports` conditions lead to.
   */
  const aliases = (name: string, entryPoint: string): Array<string> => {
    const targets = exportTargets(packageJson(name)?.exports?.[entryPoint ? `./${entryPoint}` : '.'])
      .map((target) => path.posix.basename(target).replace(/\.m?js$/, ''));
    return entryPointsOf(name)
      .map((other) => other.path)
      .filter((other) => other !== entryPoint && targets.includes(bundleName(name, other)));
  };

  /**
   * Returns the packages that the entry points need, other than the package itself.
   */
  const needs = (name: string, paths: ReadonlyArray<string>): Array<string> => {
    const seen = new Set<string>();
    const found = new Set<string>();
    const queue: Array<[string, string]> = paths.map((entryPoint) => [name, entryPoint]);
    for (let next = queue.pop(); next; next = queue.pop()) {
      const [pkg, entryPoint] = next;
      const key = `${pkg}:${entryPoint}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      aliases(pkg, entryPoint).forEach((alias) => queue.push([pkg, alias]));
      const imports = entryPointsOf(pkg).find((candidate) => candidate.path === entryPoint)?.imports ?? [];
      imports.filter((module) => !isBuiltin(module)).forEach((module) => {
        const imported = packageOfModule(module);
        found.add(imported);
        if (folders.has(imported)) {
          queue.push([imported, entryPointOfModule(imported, module)]);
        }
      });
    }
    found.delete(name);
    return Array.from(found).sort();
  };

  const peer = (name: string): DaffDocInstallPeer => {
    const json = packageJson(name);
    const range = folders.has(name) ? undefined : ranges[name];
    return {
      ...range ? { range } : {},
      requiredPeers: Object.keys(json?.peerDependencies ?? {})
        .filter((peerName) => !json?.peerDependenciesMeta?.[peerName]?.optional)
        .sort(),
    };
  };

  /**
   * Returns the peers that the packages require, and the peers that those require.
   */
  const requiredClosure = (names: ReadonlyArray<string>): Set<string> => {
    const found = new Set<string>();
    const queue = names.flatMap((pkg) => peer(pkg).requiredPeers);
    for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
      if (!found.has(next)) {
        found.add(next);
        queue.push(...peer(next).requiredPeers);
      }
    }
    return found;
  };

  const read = (name: string): DaffDocInstall | undefined => {
    if (!folders.has(name)) {
      return undefined;
    }
    const all = entryPointsOf(name).map((entryPoint) => entryPoint.path);
    const testsOf = (paths: ReadonlyArray<string>) => all.filter((entryPoint) =>
      isTesting(entryPoint) && paths.includes(entryPoint.split('/').filter((segment) => segment !== 'testing').join('/')));

    const packages = needs(name, all.includes('') ? [''] : []);
    const testPackages = needs(name, testsOf(['']));
    const groups = all
      .filter((entryPoint) => entryPoint !== '' && entryPoint !== 'driver' && !isTesting(entryPoint))
      .reduce((acc, entryPoint) => {
        const option = optionPath(entryPoint);
        return acc.set(option, [...acc.get(option) ?? [], entryPoint]);
      }, new Map<string, Array<string>>());

    // what the main entry point already installs, with the peers that Yarn has to be told about too
    const base = new Set([...packages, ...requiredClosure([name, ...packages])]);
    const testBase = new Set([...base, ...testPackages, ...requiredClosure(testPackages)]);
    const adds = (option: DaffDocInstallOption) =>
      option.packages.some((pkg) => !base.has(pkg))
      || option.testPackages.some((pkg) => !testBase.has(pkg) && !option.packages.includes(pkg));
    const options = Array.from(groups, ([option, paths]): [string, DaffDocInstallOption] => {
      const isDriver = option.startsWith('driver/');
      const withDriver = isDriver && all.includes('driver') ? ['driver', ...paths] : paths;
      return [option, {
        id: isDriver ? option.slice('driver/'.length) : option,
        packages: needs(name, withDriver),
        testPackages: needs(name, testsOf(withDriver)),
      }];
    }).filter(([, option]) => adds(option));

    const lists = [
      packages,
      testPackages,
      ...options.flatMap(([, option]) => [option.packages, option.testPackages]),
    ];
    const peers: Record<string, DaffDocInstallPeer> = {};
    const queue = [name, ...lists.flat()];
    for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
      if (!Object.hasOwn(peers, next)) {
        peers[next] = peer(next);
        queue.push(...peers[next].requiredPeers);
      }
    }

    return {
      name,
      packages,
      testPackages,
      features: options.filter(([option]) => !option.startsWith('driver/')).map(([, option]) => option),
      drivers: options.filter(([option]) => option.startsWith('driver/')).map(([, option]) => option),
      peers: Object.fromEntries(Object.entries(peers).sort(([a], [b]) => a.localeCompare(b))),
    };
  };

  return { read };
};
