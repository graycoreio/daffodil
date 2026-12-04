import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import {
  dirname,
  join,
} from 'path';

import { daffCommerceConditions } from './index';

const write = (path: string, content: unknown) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof content === 'string' ? content : JSON.stringify(content));
};

const writeFixturePackage = (root: string) => {
  const dir = join(root, 'node_modules', '@daffodil', 'fixture');
  write(join(dir, 'package.json'), {
    name: '@daffodil/fixture',
    exports: {
      './driver/magento/auto': {
        'fixture-magento-2.4.7': { types: './v247.d.ts', default: './v247.js' },
        types: './auto.d.ts',
        default: './auto.js',
      },
    },
  });
  write(join(dir, 'v247.d.ts'), 'export declare const DRIVER: string;');
  write(join(dir, 'auto.d.ts'), 'export {};');
};

const shopBuildTarget = (options: object) => ({
  targets: {
    build: {
      executor: '@daffodil/commerce:application',
      options,
    },
  },
});

describe('@daffodil/commerce/conditions | daffCommerceConditions', () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'daff-commerce-conditions-'));
    writeFixturePackage(root);
    write(join(root, 'nx.json'), {});
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('reads the drivers from the nearest project above the directory', () => {
    write(join(root, 'apps', 'shop', 'project.json'), shopBuildTarget({ drivers: { magento: '2.4.7-p10' }}));

    expect(daffCommerceConditions(join(root, 'apps', 'shop', 'src'))).toEqual(['fixture-magento-2.4.7']);
  });

  it('reads the drivers from the configured project root', () => {
    write(join(root, 'apps', 'shop', 'project.json'), shopBuildTarget({ drivers: { magento: '2.4.7' }}));

    expect(daffCommerceConditions(join(root, 'libs', 'feature'), { project: 'apps/shop' })).toEqual(['fixture-magento-2.4.7']);
  });

  it('reads the drivers from the configured target', () => {
    write(join(root, 'apps', 'shop', 'project.json'), { targets: { compile: { options: { drivers: { magento: '2.4.7' }}}}});

    expect(daffCommerceConditions(root, { project: 'apps/shop', target: 'compile' })).toEqual(['fixture-magento-2.4.7']);
  });

  it('reads the drivers from an angular.json project by name or root', () => {
    rmSync(join(root, 'nx.json'));
    write(join(root, 'angular.json'), {
      version: 1,
      projects: {
        shop: {
          root: 'projects/shop',
          architect: { build: { builder: '@daffodil/commerce:application', options: { drivers: { magento: '2.4.7' }}}},
        },
      },
    });

    expect(daffCommerceConditions(root, { project: 'shop' })).toEqual(['fixture-magento-2.4.7']);
    expect(daffCommerceConditions(join(root, 'projects', 'shop', 'src'))).toEqual(['fixture-magento-2.4.7']);
  });

  it('uses drivers set in the options', () => {
    expect(daffCommerceConditions(root, { drivers: { magento: '2.4.7' }})).toEqual(['fixture-magento-2.4.7']);
  });

  it('throws when no project sets drivers', () => {
    write(join(root, 'libs', 'feature', 'project.json'), shopBuildTarget({}));

    expect(() => daffCommerceConditions(join(root, 'libs', 'feature'))).toThrowError(/Pass the project or target option/);
  });

  it('throws when there is no workspace', () => {
    rmSync(join(root, 'nx.json'));

    expect(() => daffCommerceConditions(root)).toThrowError(/Could not find an angular.json or nx.json/);
  });
});
