import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { createInstallReader } from './install';

describe('createInstallReader', () => {
  let root: string;

  const write = (file: string, content: string | object): void => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), typeof content === 'string' ? content : JSON.stringify(content));
  };

  const folders = (...names: Array<[string, string]>) => new Map(names.map(([name, folder]) => [name, path.join(root, folder)]));

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'install-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should read what the main entry point imports, with the ranges of the root package.json and the peers that packages require', () => {
    write('package.json', { dependencies: { '@angular/core': '^22', rxjs: '^7.0.0' }, devDependencies: { 'monaco-editor': '^0.52.0' }});
    write('node_modules/@angular/core/package.json', { peerDependencies: { rxjs: '^7', 'zone.js': '~0.16' }, peerDependenciesMeta: { 'zone.js': { optional: true }}});
    write('node_modules/rxjs/package.json', {});
    write('node_modules/monaco-editor/package.json', {});
    write('libs/content/package.json', {
      name: '@daffodil/content',
      peerDependencies: { '@angular/core': '0.0.0-PLACEHOLDER', 'monaco-editor': '0.0.0-PLACEHOLDER' },
      peerDependenciesMeta: { 'monaco-editor': { optional: true }},
    });
    write('libs/content/ng-package.json', { lib: { entryFile: 'src/index.ts' }});
    write('libs/content/src/index.ts', `export * from './editor';\nimport { readFileSync } from 'node:fs';`);
    write('libs/content/src/editor/index.ts', `import { Component } from '@angular/core';\nimport type { editor } from 'monaco-editor';`);
    write('libs/content/src/unused.ts', `import { faker } from '@faker-js/faker';`);

    expect(createInstallReader(root, folders(['@daffodil/content', 'libs/content'])).read('@daffodil/content')).toEqual({
      name: '@daffodil/content',
      packages: ['@angular/core', 'monaco-editor'],
      testPackages: [],
      features: [],
      drivers: [],
      peers: {
        '@angular/core': { range: '^22', requiredPeers: ['rxjs']},
        '@daffodil/content': { requiredPeers: ['@angular/core']},
        'monaco-editor': { range: '^0.52.0', requiredPeers: []},
        rxjs: { range: '^7.0.0', requiredPeers: []},
      },
    });
  });

  it('should make an option of each entry point and driver that needs more, and follow the entry points of other packages', () => {
    write('package.json', { dependencies: { '@ngrx/store': '^22', '@faker-js/faker': '^10.3.0', graphql: '^16.10.0' }});
    write('node_modules/@ngrx/store/package.json', {});
    write('node_modules/@faker-js/faker/package.json', {});
    write('node_modules/graphql/package.json', {});
    write('libs/core/package.json', { name: '@daffodil/core' });
    write('libs/core/ng-package.json', {});
    write('libs/core/src/public_api.ts', `export const core = 1;`);
    write('libs/core/graphql/ng-package.json', {});
    write('libs/core/graphql/src/public_api.ts', `import { gql } from 'graphql';`);
    write('libs/cart/package.json', {
      name: '@daffodil/cart',
      peerDependencies: { '@daffodil/core': '0.0.0-PLACEHOLDER' },
      exports: { './driver/magento/auto': { 'cart-magento-2.4.7': { default: './fesm2022/daffodil-cart-driver-magento-2.4.7.mjs' }}},
    });
    write('libs/cart/ng-package.json', {});
    write('libs/cart/src/public_api.ts', `import { core } from '@daffodil/core';`);
    write('libs/cart/testing/ng-package.json', {});
    write('libs/cart/testing/src/public_api.ts', `import { faker } from '@faker-js/faker';`);
    write('libs/cart/state/ng-package.json', {});
    write('libs/cart/state/src/public_api.ts', `import { Store } from '@ngrx/store';\nimport { core } from '@daffodil/cart';`);
    write('libs/cart/routing/ng-package.json', {});
    write('libs/cart/routing/src/public_api.ts', `import { core } from '@daffodil/core';`);
    write('libs/cart/driver/ng-package.json', {});
    write('libs/cart/driver/src/public_api.ts', `export interface Driver {}`);
    write('libs/cart/driver/magento/2.4.7/ng-package.json', {});
    write('libs/cart/driver/magento/2.4.7/src/public_api.ts', `import { gql } from '@daffodil/core/graphql';`);
    write('libs/cart/driver/magento/auto/ng-package.json', {});
    write('libs/cart/driver/magento/auto/src/public_api.ts', `export const auto = true;`);

    expect(createInstallReader(root, folders(['@daffodil/cart', 'libs/cart'], ['@daffodil/core', 'libs/core'])).read('@daffodil/cart')).toEqual({
      name: '@daffodil/cart',
      packages: ['@daffodil/core'],
      testPackages: ['@faker-js/faker'],
      features: [
        { id: 'state', packages: ['@daffodil/core', '@ngrx/store'], testPackages: []},
      ],
      drivers: [
        { id: 'magento', packages: ['@daffodil/core', 'graphql'], testPackages: []},
      ],
      peers: {
        '@daffodil/cart': { requiredPeers: ['@daffodil/core']},
        '@daffodil/core': { requiredPeers: []},
        '@faker-js/faker': { range: '^10.3.0', requiredPeers: []},
        '@ngrx/store': { range: '^22', requiredPeers: []},
        graphql: { range: '^16.10.0', requiredPeers: []},
      },
    });
  });

  it('should leave out an option whose packages the package requires as peers', () => {
    write('package.json', { dependencies: { '@angular/cdk': '^22' }});
    write('node_modules/@angular/cdk/package.json', {});
    write('libs/design/package.json', { name: '@daffodil/design', peerDependencies: { '@angular/cdk': '0.0.0-PLACEHOLDER' }});
    write('libs/design/ng-package.json', {});
    write('libs/design/src/public_api.ts', `export const design = 1;`);
    write('libs/design/modal/ng-package.json', {});
    write('libs/design/modal/src/public_api.ts', `import { Overlay } from '@angular/cdk/overlay';`);

    expect(createInstallReader(root, folders(['@daffodil/design', 'libs/design'])).read('@daffodil/design')?.features).toEqual([]);
  });

  it('should read nothing for a package that is not in the workspace', () => {
    expect(createInstallReader(root, folders()).read('@daffodil/cart')).toBeUndefined();
  });
});
