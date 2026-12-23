import { join } from 'node:path';

import {
  createDependencies,
  hasAutoVersionedDrivers,
} from './plugin.ts';

const root = join(import.meta.dirname, 'test-data');

describe('@daffodil/tools-drivers | hasAutoVersionedDrivers', () => {
  it('finds the drivers in the driver directory of a platform', () => {
    expect(hasAutoVersionedDrivers(join(root, 'domain-package'))).toBe(true);
  });

  it('finds the drivers in the directory of a platform', () => {
    expect(hasAutoVersionedDrivers(join(root, 'driver-package'))).toBe(true);
  });

  it('ignores drivers that have no auto entry point', () => {
    expect(hasAutoVersionedDrivers(join(root, 'versions-without-auto'))).toBe(false);
  });

  it('ignores an auto entry point that is not in the directory of a platform', () => {
    expect(hasAutoVersionedDrivers(join(root, 'auto-without-versions'))).toBe(false);
  });

  it('ignores a project without drivers', () => {
    expect(hasAutoVersionedDrivers(join(root, 'no-drivers'))).toBe(false);
  });
});

describe('@daffodil/tools-drivers | createDependencies', () => {
  it('makes the tools project depend on each project that has automatically versioned drivers', () => {
    expect(createDependencies(undefined, {
      workspaceRoot: root,
      projects: {
        '@daffodil/tools-drivers': { root: 'no-drivers' },
        '@daffodil/product': { root: 'domain-package' },
        '@daffodil/driver': { root: 'driver-package' },
        '@daffodil/core': { root: 'no-drivers' },
      },
    })).toEqual([
      { source: '@daffodil/tools-drivers', target: '@daffodil/product', type: 'implicit' },
      { source: '@daffodil/tools-drivers', target: '@daffodil/driver', type: 'implicit' },
    ]);
  });

  it('adds nothing to a workspace without the tools project', () => {
    expect(createDependencies(undefined, {
      workspaceRoot: root,
      projects: {
        '@daffodil/product': { root: 'domain-package' },
      },
    })).toEqual([]);
  });
});
