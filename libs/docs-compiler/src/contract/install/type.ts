/**
 * A package that an install command can name.
 */
export interface DaffDocInstallPeer {
  /**
   * The version range to install, such as `^22`. Without one, the package manager installs the latest version.
   */
  range?: string;
  /**
   * The peers that the package requires, which npm and pnpm install with it and Yarn does not.
   * Its optional peers are left out.
   */
  requiredPeers: Array<string>;
}

/**
 * A part of a package that a reader can choose to install, such as its state layer or one of its drivers.
 */
export interface DaffDocInstallOption {
  /**
   * The id of the option. A feature's is the path of its entry point, such as `state`.
   * A driver's is the name of its folder in `driver/`, such as `magento`.
   */
  id: string;
  /**
   * The packages that the option's entry points import, and the packages that those import, other than the package itself.
   */
  packages: Array<string>;
  /**
   * The packages that the option's testing entry points import, the same way.
   */
  testPackages: Array<string>;
}

/**
 * What a page needs to show the install commands of a package.
 */
export interface DaffDocInstall {
  /**
   * The name of the package, such as `@daffodil/cart`.
   */
  name: string;
  /**
   * The packages that the main entry point imports, and the packages that those import, other than the package itself.
   */
  packages: Array<string>;
  /**
   * The packages that the main entry point's testing entry point imports, the same way.
   */
  testPackages: Array<string>;
  /**
   * The entry points that need packages that the main entry point doesn't, other than the drivers.
   */
  features: Array<DaffDocInstallOption>;
  /**
   * The drivers whose entry points need packages that the main entry point doesn't.
   */
  drivers: Array<DaffDocInstallOption>;
  /**
   * The package itself and every package that an option names, and the peers that they require, by name.
   */
  peers: Record<string, DaffDocInstallPeer>;
}

/**
 * The install data of the packages whose `install` elements a page shows, by package name.
 */
export type DaffDocInstalls = Record<string, DaffDocInstall>;
