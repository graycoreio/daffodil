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

import {
  daffDocsGroupPackageFolders,
  daffDocsNamesGlob,
  daffDocsPackageFolders,
  daffDocsPackageId,
  daffDocsPackageName,
  daffDocsPackageScope,
} from './package-folders';

describe('daffDocsPackageFolders', () => {
  let root: string;

  const addPackage = (folder: string, packageJson?: object): void => {
    fs.mkdirSync(path.join(root, folder), { recursive: true });
    if (packageJson) {
      fs.writeFileSync(path.join(root, folder, 'package.json'), JSON.stringify(packageJson));
    }
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'package-folders-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should list the folders that the globs match, without the negated and the private ones', () => {
    addPackage('libs/cart', { name: '@daffodil/cart' });
    addPackage('libs/design', { name: '@daffodil/design' });
    addPackage('libs/branding', { name: '@daffodil/branding', private: true });
    addPackage('tools/builders', { name: '@daffodil/builders' });
    addPackage('tools/eslint');

    expect(daffDocsPackageFolders(['tools/*', 'libs/*', '!libs/design'], root)).toEqual([
      { folder: 'libs/cart', base: 'libs', name: 'cart', packageJson: { name: '@daffodil/cart' }},
      { folder: 'tools/builders', base: 'tools', name: 'builders', packageJson: { name: '@daffodil/builders' }},
      { folder: 'tools/eslint', base: 'tools', name: 'eslint', packageJson: undefined },
    ]);
  });

  it('should list a folder that a glob matches after a negated glob left out the folder that holds it', () => {
    addPackage('tools/builders', { name: '@daffodil/builders' });
    addPackage('tools/eslint/config/src');
    addPackage('tools/eslint/config', { name: '@daffodil/eslint-config' });
    addPackage('tools/eslint/plugin', { name: 'eslint-plugin-daffodil' });

    expect(daffDocsPackageFolders(['tools/*', '!tools/eslint', 'tools/eslint/config'], root)).toEqual([
      { folder: 'tools/builders', base: 'tools', name: 'builders', packageJson: { name: '@daffodil/builders' }},
      { folder: 'tools/eslint/config', base: 'tools/eslint', name: 'config', packageJson: { name: '@daffodil/eslint-config' }},
    ]);
  });

  it('should leave out a folder that a negated glob matches after the glob that lists it', () => {
    addPackage('tools/eslint/config', { name: '@daffodil/eslint-config' });
    addPackage('tools/eslint/plugin', { name: 'eslint-plugin-daffodil' });

    expect(daffDocsPackageFolders(['tools/eslint/*', '!tools/eslint/plugin'], root)).toEqual([
      { folder: 'tools/eslint/config', base: 'tools/eslint', name: 'config', packageJson: { name: '@daffodil/eslint-config' }},
    ]);
  });
});

describe('daffDocsPackageName', () => {
  it('should return the name of the package.json', () => {
    expect(daffDocsPackageName({ folder: 'tools/schematics', base: 'tools', name: 'schematics', packageJson: { name: '@daffodil/commerce' }})).toEqual('@daffodil/commerce');
  });

  it('should return the name of a folder without a package.json', () => {
    expect(daffDocsPackageName({ folder: 'tools/stylelint', base: 'tools', name: 'stylelint' })).toEqual('stylelint');
  });
});

describe('daffDocsPackageId', () => {
  it('should return the name of the package.json without its scope', () => {
    expect(daffDocsPackageId({ folder: 'tools/eslint/config', base: 'tools/eslint', name: 'config', packageJson: { name: '@daffodil/eslint-config' }})).toEqual('eslint-config');
  });

  it('should return an unscoped name as it is', () => {
    expect(daffDocsPackageId({ folder: 'tools/eslint/plugin', base: 'tools/eslint', name: 'plugin', packageJson: { name: 'eslint-plugin-daffodil' }})).toEqual('eslint-plugin-daffodil');
  });

  it('should return the name of a folder without a package.json', () => {
    expect(daffDocsPackageId({ folder: 'tools/stylelint', base: 'tools', name: 'stylelint' })).toEqual('stylelint');
  });
});

describe('daffDocsGroupPackageFolders', () => {
  it('should group the folders by their base', () => {
    const groups = daffDocsGroupPackageFolders([
      { folder: 'libs/auth', base: 'libs', name: 'auth' },
      { folder: 'libs/cart', base: 'libs', name: 'cart' },
      { folder: 'tools/builders', base: 'tools', name: 'builders' },
    ]);

    expect(Array.from(groups.keys())).toEqual(['libs', 'tools']);
    expect(groups.get('libs')?.map((pkg) => pkg.name)).toEqual(['auth', 'cart']);
  });
});

describe('daffDocsNamesGlob', () => {
  it('should match one name as it is', () => {
    expect(daffDocsNamesGlob(['cart'])).toEqual('cart');
  });

  it('should match several names with braces', () => {
    expect(daffDocsNamesGlob(['auth', 'cart'])).toEqual('{auth,cart}');
  });
});

describe('daffDocsPackageScope', () => {
  it('should return the scope of a scoped name', () => {
    expect(daffDocsPackageScope('@daffodil/commerce')).toEqual('@daffodil');
  });

  it('should return an empty scope for an unscoped name', () => {
    expect(daffDocsPackageScope('commerce')).toEqual('');
  });
});
