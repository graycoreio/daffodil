import * as path from 'node:path';

import {
  type DaffDocsBuilder,
  daffDocsPackageFolders,
  daffDocsReadInputFolder,
} from '@daffodil/docs-compiler';

import { driverSupport } from './plugin';
import type { DaffioDriverSupportMatrix } from './type';

/**
 * Builds the table of which drivers each package supports, from the driver folders of the packages that `source` matches.
 * `source` matches package folders in one folder, such as `libs/*`. Private packages are left out.
 * The table is written to the section's path, such as `/docs/driver-support.json`.
 */
const driverSupportBuilder: DaffDocsBuilder<object, DaffioDriverSupportMatrix> = {
  name: 'driver-support',
  cacheable: true,
  setup: (section, context) => {
    const folders = daffDocsPackageFolders(section.source, context.root);
    const bases = Array.from(new Set(folders.map((pkg) => pkg.base)));
    if (bases.length !== 1) {
      throw new Error(`The driver support section ${section.path} needs package folders that are all in one folder`);
    }
    const included = new Set(folders.map((pkg) => pkg.name));
    const excluded = daffDocsReadInputFolder(path.join(context.root, bases[0]))
      .filter((entry) => entry.isDirectory() && !included.has(entry.name))
      .map((entry) => entry.name);

    // the file is not one of the compiler's formats, so `index.spec.ts` tests its shape
    return {
      plugins: [driverSupport({ packages: bases[0], excluded, output: context.outputFolder })],
    };
  },
};

export default driverSupportBuilder;
