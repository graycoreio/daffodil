import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsInstallCommands } from './commands';
import type { DaffDocInstall } from './type';

describe('daffDocsInstallCommands', () => {
  describe('for the main entry point', () => {
    const install: DaffDocInstall = {
      name: '@daffodil/cart',
      packages: ['@angular/core', '@daffodil/core', '@daffodil/product', 'monaco-editor'],
      testPackages: [],
      features: [],
      drivers: [],
      peers: {
        '@daffodil/cart': { requiredPeers: ['@angular/core', '@daffodil/core', '@daffodil/product']},
        '@daffodil/core': { requiredPeers: ['@angular/core', 'rxjs']},
        '@daffodil/product': { requiredPeers: ['@daffodil/core']},
        '@angular/core': { range: '^22', requiredPeers: ['rxjs']},
        rxjs: { range: '^7.0.0', requiredPeers: []},
        'monaco-editor': { range: '^0.52.0', requiredPeers: []},
      },
    };
    const selection = { features: [], testing: false };

    it('leaves out the peers that npm installs, and names the optional ones', () => {
      expect(daffDocsInstallCommands(install, selection, 'npm')).toEqual({
        install: 'npm install @daffodil/cart monaco-editor@^0.52.0',
      });
    });

    it('leaves out the peers that pnpm installs, and names the optional ones', () => {
      expect(daffDocsInstallCommands(install, selection, 'pnpm')).toEqual({
        install: 'pnpm add @daffodil/cart monaco-editor@^0.52.0',
      });
    });

    it('names every package and the peers they require for Yarn', () => {
      expect(daffDocsInstallCommands(install, selection, 'yarn')).toEqual({
        install: 'yarn add @daffodil/cart @daffodil/core @daffodil/product @angular/core@^22 monaco-editor@^0.52.0 rxjs@^7.0.0',
      });
    });
  });

  describe('for a feature and a driver', () => {
    const install: DaffDocInstall = {
      name: '@daffodil/cart',
      packages: ['@daffodil/core'],
      testPackages: [],
      features: [
        { id: 'state', packages: ['@daffodil/core', '@ngrx/effects', '@ngrx/store'], testPackages: []},
        { id: 'routing', packages: ['@angular/router'], testPackages: []},
      ],
      drivers: [
        { id: 'in-memory', packages: ['angular-in-memory-web-api'], testPackages: []},
        { id: 'magento', packages: ['apollo-angular', 'graphql'], testPackages: []},
      ],
      peers: {
        '@daffodil/cart': { requiredPeers: ['@daffodil/core']},
        '@daffodil/core': { requiredPeers: []},
        '@ngrx/effects': { range: '^22', requiredPeers: ['@ngrx/store']},
        '@ngrx/store': { range: '^22', requiredPeers: []},
        '@angular/router': { range: '^22', requiredPeers: []},
        'angular-in-memory-web-api': { range: '^0.22.0', requiredPeers: []},
        'apollo-angular': { range: '^14.0.0', requiredPeers: ['graphql']},
        graphql: { range: '^16.10.0', requiredPeers: []},
      },
    };

    it('names what the selected options need, and leaves out a peer that a named package requires for npm', () => {
      expect(daffDocsInstallCommands(install, { features: ['state'], driver: 'magento', testing: false }, 'npm')).toEqual({
        install: 'npm install @daffodil/cart @ngrx/effects@^22 apollo-angular@^14.0.0',
      });
    });

    it('names every package that the selected options need for Yarn', () => {
      expect(daffDocsInstallCommands(install, { features: ['state'], driver: 'magento', testing: false }, 'yarn')).toEqual({
        install: 'yarn add @daffodil/cart @daffodil/core @ngrx/effects@^22 @ngrx/store@^22 apollo-angular@^14.0.0 graphql@^16.10.0',
      });
    });

    it('leaves out the options that are not selected', () => {
      expect(daffDocsInstallCommands(install, { features: ['routing'], driver: 'in-memory', testing: false }, 'npm')).toEqual({
        install: 'npm install @daffodil/cart @angular/router@^22 angular-in-memory-web-api@^0.22.0',
      });
    });
  });

  describe('with testing', () => {
    const install: DaffDocInstall = {
      name: '@daffodil/cart',
      packages: ['@daffodil/core'],
      testPackages: ['@daffodil/core', '@faker-js/faker'],
      features: [
        { id: 'state', packages: ['@ngrx/store'], testPackages: ['@ngrx/store', '@ngrx/entity']},
      ],
      drivers: [],
      peers: {
        '@daffodil/cart': { requiredPeers: ['@daffodil/core']},
        '@daffodil/core': { requiredPeers: []},
        '@ngrx/store': { range: '^22', requiredPeers: []},
        '@ngrx/entity': { range: '^22', requiredPeers: ['@ngrx/store']},
        '@faker-js/faker': { range: '^10.3.0', requiredPeers: []},
      },
    };

    it('installs what only the tests need as dev dependencies', () => {
      expect(daffDocsInstallCommands(install, { features: ['state'], testing: true }, 'npm')).toEqual({
        install: 'npm install @daffodil/cart @ngrx/store@^22',
        dev: 'npm install -D @faker-js/faker@^10.3.0 @ngrx/entity@^22',
      });
    });

    it('installs what only the tests need as dev dependencies for Yarn', () => {
      expect(daffDocsInstallCommands(install, { features: ['state'], testing: true }, 'yarn')).toEqual({
        install: 'yarn add @daffodil/cart @daffodil/core @ngrx/store@^22',
        dev: 'yarn add -D @faker-js/faker@^10.3.0 @ngrx/entity@^22',
      });
    });

    it('has no dev command when the tests need nothing more', () => {
      const noTestPackages: DaffDocInstall = {
        name: '@daffodil/cart',
        packages: ['@daffodil/core'],
        testPackages: ['@daffodil/core'],
        features: [],
        drivers: [],
        peers: {
          '@daffodil/cart': { requiredPeers: ['@daffodil/core']},
          '@daffodil/core': { requiredPeers: []},
        },
      };

      expect(daffDocsInstallCommands(noTestPackages, { features: [], testing: true }, 'npm')).toEqual({
        install: 'npm install @daffodil/cart',
      });
    });
  });

  it('names one package of two that require each other for npm', () => {
    const install: DaffDocInstall = {
      name: '@daffodil/cart',
      packages: ['a', 'b'],
      testPackages: [],
      features: [],
      drivers: [],
      peers: {
        '@daffodil/cart': { requiredPeers: []},
        a: { requiredPeers: ['b']},
        b: { requiredPeers: ['a']},
      },
    };

    expect(daffDocsInstallCommands(install, { features: [], testing: false }, 'npm')).toEqual({
      install: 'npm install @daffodil/cart b',
    });
  });

  it('quotes a range that a shell would read differently', () => {
    const install: DaffDocInstall = {
      name: '@daffodil/cart',
      packages: ['graphql'],
      testPackages: [],
      features: [],
      drivers: [],
      peers: {
        '@daffodil/cart': { requiredPeers: []},
        graphql: { range: '>=16 <17', requiredPeers: []},
      },
    };

    expect(daffDocsInstallCommands(install, { features: [], testing: false }, 'npm')).toEqual({
      install: 'npm install @daffodil/cart "graphql@>=16 <17"',
    });
  });
});
