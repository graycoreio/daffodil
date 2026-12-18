import * as path from 'node:path';

import type { DaffDocsPlugin } from '@daffodil/docs-compiler';

import {
  buildDriverSupportMatrix,
  readPackageDrivers,
} from './build-matrix';
import { DAFF_DRIVER_SUPPORT_CONFIG } from './config';
import { serializeDriverSupport } from './serialize';

export interface DriverSupportOptions {
  /**
   * The folder of the packages, relative to the root.
   */
  packages: string;
  /**
   * Package folders that are left out.
   */
  excluded: ReadonlyArray<string>;
  /**
   * The path of the matrix, relative to the output folder.
   */
  output: string;
}

/**
 * Writes the driver support matrix, built from the driver folders of every package.
 * The folders are read in every build. That is cheap, and the file is only written when it changes.
 */
export const driverSupport = (options: DriverSupportOptions): DaffDocsPlugin => ({
  name: 'driver-support',
  cacheable: true,
  emit: (_, context) => [{
    path: options.output,
    content: JSON.stringify(serializeDriverSupport(buildDriverSupportMatrix(
      readPackageDrivers(path.resolve(context.root, options.packages), [...options.excluded]),
      DAFF_DRIVER_SUPPORT_CONFIG,
    )), null, 2),
  }],
});
