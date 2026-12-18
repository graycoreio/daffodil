import * as path from 'path';

import {
  daffDocsInputExists,
  daffDocsReadInputFolder,
} from '@daffodil/docs-compiler';
import { DaffDocKind } from '@daffodil/docs-compiler/contract';

import { DaffDriverSupportConfig } from './config';
import { DaffioDriverSupportMatrix } from './type';
import {
  DAFFIO_DOCS_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../paths';

/**
 * Maps package folder names to the names of their driver folders.
 */
export type DaffPackageDrivers = Record<string, string[]>;

/**
 * Lists the driver folders, `libs/<package>/driver/<driver>`, of every package in `libsPath`.
 * Packages without a `driver` folder, and excluded packages, are left out.
 * The folders are read with the compiler's helpers, so that the compiler knows them as inputs of the build.
 */
export const readPackageDrivers = (libsPath: string, excluded: string[]): DaffPackageDrivers =>
  daffDocsReadInputFolder(libsPath)
    .filter((entry) => entry.isDirectory() && !excluded.includes(entry.name))
    .reduce<DaffPackageDrivers>((acc, entry) => {
      const driverPath = path.join(libsPath, entry.name, 'driver');
      if (daffDocsInputExists(driverPath)) {
        acc[entry.name] = daffDocsReadInputFolder(driverPath)
          .filter((driver) => driver.isDirectory())
          .map((driver) => driver.name);
      }
      return acc;
    }, {});

/**
 * Builds the driver support matrix from each package's driver folders.
 * Only packages with a driver for at least one configured platform are included.
 */
export const buildDriverSupportMatrix = (
  packageDrivers: DaffPackageDrivers,
  config: DaffDriverSupportConfig,
): DaffioDriverSupportMatrix => {
  const platformsOf = (pkg: string): string[] => config.platforms
    .filter((platform) => packageDrivers[pkg]?.includes(platform.driver))
    .map((platform) => platform.id);
  const toPackages = (pkgs: string[]) => pkgs
    .map((pkg) => ({
      name: `@daffodil/${pkg}`,
      path: `/${DAFFIO_DOCS_PATH}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.PACKAGE]}/${pkg}`,
      platforms: platformsOf(pkg),
    }))
    .filter((pkg) => pkg.platforms.length > 0);

  const listed = new Set(config.areas.flatMap((area) => area.packages));
  const unlisted = Object.keys(packageDrivers).filter((pkg) => !listed.has(pkg)).sort();

  return {
    platforms: config.platforms.map(({ id, label, selected }) => ({ id, label, selected })),
    areas: [
      ...config.areas.map((area) => ({ label: area.label, packages: toPackages(area.packages) })),
      { label: config.fallbackArea, packages: toPackages(unlisted) },
    ].filter((area) => area.packages.length > 0),
  };
};
