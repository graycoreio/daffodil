import type { DaffDocInstall } from './type';

/**
 * The package managers that the install commands are written for.
 */
export type DaffDocsPackageManager = 'npm' | 'pnpm' | 'yarn';

/**
 * The package managers, in the order a page shows them.
 */
export const DAFF_DOCS_PACKAGE_MANAGERS: ReadonlyArray<DaffDocsPackageManager> = ['npm', 'pnpm', 'yarn'];

/**
 * What a reader chose to install.
 */
export interface DaffDocsInstallSelection {
  /**
   * The ids of the features.
   */
  features: ReadonlyArray<string>;
  /**
   * The id of the driver, if any.
   */
  driver?: string;
  /**
   * Whether to install what the testing entry points need, as dev dependencies.
   */
  testing: boolean;
}

/**
 * The commands that install a selection, for one package manager.
 */
export interface DaffDocsInstallCommands {
  /**
   * The command that installs the packages the app needs.
   */
  install: string;
  /**
   * The command that installs the packages that only the tests need, as dev dependencies.
   * Only a selection with `testing` that needs more packages has one.
   */
  dev?: string;
}

const ADD: Record<DaffDocsPackageManager, string> = {
  npm: 'npm install',
  pnpm: 'pnpm add',
  yarn: 'yarn add',
};

/**
 * Returns the packages that a set of packages requires as peers, and the peers that those require, but not the set itself
 * unless one of them requires another.
 */
const requiredPeers = (install: DaffDocInstall, packages: Iterable<string>): Set<string> => {
  const found = new Set<string>();
  const queue = Array.from(packages, (name) => install.peers[name]?.requiredPeers ?? []).flat();
  for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
    if (!found.has(name)) {
      found.add(name);
      queue.push(...install.peers[name]?.requiredPeers ?? []);
    }
  }
  return found;
};

/**
 * Returns the packages to name in a command, so that every needed package that isn't present yet is installed.
 *
 * Yarn installs no peers, so it names every needed package and the peers they require.
 * npm (7 and later) and pnpm (8 and later, with `auto-install-peers` on by default) install the peers that a package requires,
 * so they leave out a package that a named or present package requires.
 * Neither installs optional peers.
 */
const toName = (
  install: DaffDocInstall,
  needed: ReadonlySet<string>,
  present: ReadonlySet<string>,
  manager: DaffDocsPackageManager,
): Set<string> => {
  if (manager === 'yarn') {
    return new Set([...needed, ...requiredPeers(install, needed)].filter((name) => !present.has(name)));
  }

  const installedWith = requiredPeers(install, present);
  const named = new Set([...needed].filter((name) => !present.has(name) && !installedWith.has(name)));
  // a package that another named package requires is installed without being named
  Array.from(named).sort().forEach((name) => {
    if (requiredPeers(install, [...named].filter((other) => other !== name)).has(name)) {
      named.delete(name);
    }
  });
  return named;
};

/**
 * Returns the package with its version range, such as `@ngrx/store@^22`.
 * A range that a shell would read differently, such as one with a space or `>`, is quoted.
 */
const specifier = (install: DaffDocInstall, name: string): string => {
  const range = install.peers[name]?.range;
  if (!range) {
    return name;
  }
  const spec = `${name}@${range}`;
  return /^[\w.^~*-]+$/.test(range) ? spec : `"${spec}"`;
};

/**
 * Orders the packages of a command: the package itself, then its own scope's packages, then the rest, each alphabetically.
 */
const order = (install: DaffDocInstall, names: Iterable<string>): Array<string> => {
  const scope = install.name.startsWith('@') ? install.name.slice(0, install.name.indexOf('/') + 1) : undefined;
  const rank = (name: string) => name === install.name ? 0 : scope && name.startsWith(scope) ? 1 : 2;
  return [...names].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
};

/**
 * Returns the packages that a selection needs, other than the package itself.
 */
const selected = (install: DaffDocInstall, selection: DaffDocsInstallSelection, field: 'packages' | 'testPackages'): Array<string> => {
  const options = [
    ...install.features.filter((feature) => selection.features.includes(feature.id)),
    ...install.drivers.filter((driver) => driver.id === selection.driver),
  ];
  return [...install[field], ...options.flatMap((option) => option[field])];
};

/**
 * Returns the commands that install a package and what a selection of its features and driver needs,
 * as the package manager installs peers.
 *
 * - npm and pnpm install the peers that a package requires, so their commands leave those out.
 * - Yarn installs no peers, so its commands name every package.
 * - No package manager installs optional peers, so every command names the ones the selection needs.
 *
 * With `testing`, a second command installs what only the testing entry points need, as dev dependencies.
 */
export const daffDocsInstallCommands = (
  install: DaffDocInstall,
  selection: DaffDocsInstallSelection,
  manager: DaffDocsPackageManager,
): DaffDocsInstallCommands => {
  const needed = new Set([install.name, ...selected(install, selection, 'packages')]);
  const named = toName(install, needed, new Set(), manager);
  const command = (packages: Iterable<string>, dev: boolean) =>
    [ADD[manager], ...dev ? ['-D'] : [], ...order(install, packages).map((name) => specifier(install, name))].join(' ');

  const result: DaffDocsInstallCommands = { install: command(named, false) };
  if (!selection.testing) {
    return result;
  }
  const present = new Set([...needed, ...named, ...requiredPeers(install, named)]);
  const devNamed = toName(install, new Set(selected(install, selection, 'testPackages')), present, manager);
  return devNamed.size ? { ...result, dev: command(devNamed, true) } : result;
};
