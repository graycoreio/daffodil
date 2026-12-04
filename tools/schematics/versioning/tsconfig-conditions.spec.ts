import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import {
  daffVersioningFindTsConfigs,
  daffVersioningSyncTsConfig,
  daffVersioningTsConfigMatches,
  daffVersioningUpdateTsConfigText,
} from './tsconfig-conditions';

describe('@daffodil/commerce/versioning | tsconfig conditions', () => {
  describe('daffVersioningUpdateTsConfigText', () => {
    it('adds customConditions to compilerOptions and keeps comments', () => {
      const text = [
        '/* A comment. */',
        '{',
        '  "compilerOptions": {',
        '    // Another comment.',
        '    "module": "preserve"',
        '  }',
        '}',
        '',
      ].join('\n');

      expect(daffVersioningUpdateTsConfigText(text, ['cart-magento-2.4.7', 'driver-magento-2.4.7'])).toEqual([
        '/* A comment. */',
        '{',
        '  "compilerOptions": {',
        '    // Another comment.',
        '    "module": "preserve",',
        '    "customConditions": [',
        '      "cart-magento-2.4.7",',
        '      "driver-magento-2.4.7"',
        '    ]',
        '  }',
        '}',
        '',
      ].join('\n'));
    });

    it('replaces the driver conditions and keeps other conditions', () => {
      const text = [
        '{',
        '  "compilerOptions": {',
        '    "customConditions": ["cart-magento-2.4.6", "my-condition"],',
        '    "module": "preserve"',
        '  }',
        '}',
      ].join('\n');

      expect(daffVersioningUpdateTsConfigText(text, ['cart-magento-2.4.7'])).toEqual([
        '{',
        '  "compilerOptions": {',
        '    "customConditions": [',
        '      "cart-magento-2.4.7",',
        '      "my-condition"',
        '    ],',
        '    "module": "preserve"',
        '  }',
        '}',
      ].join('\n'));
    });

    it('returns nothing when the conditions are already set', () => {
      const text = '{ "compilerOptions": { "customConditions": ["cart-magento-2.4.7", "my-condition"] } }';

      expect(daffVersioningUpdateTsConfigText(text, ['cart-magento-2.4.7'])).toBeUndefined();
    });

    it('adds compilerOptions when the tsconfig has none', () => {
      const text = [
        '{',
        '  "files": []',
        '}',
      ].join('\n');

      expect(daffVersioningUpdateTsConfigText(text, ['cart-magento-2.4.7'])).toEqual([
        '{',
        '  "files": [],',
        '  "compilerOptions": {',
        '    "customConditions": [',
        '      "cart-magento-2.4.7"',
        '    ]',
        '  }',
        '}',
      ].join('\n'));
    });

    it('fills an empty compilerOptions with tabs when the file is indented with tabs', () => {
      const text = [
        '{',
        '\t"compilerOptions": {}',
        '}',
      ].join('\n');

      expect(daffVersioningUpdateTsConfigText(text, ['cart-magento-2.4.7'])).toEqual([
        '{',
        '\t"compilerOptions": {',
        '\t\t"customConditions": [',
        '\t\t\t"cart-magento-2.4.7"',
        '\t\t]',
        '\t}',
        '}',
      ].join('\n'));
    });
  });

  describe('daffVersioningSyncTsConfig', () => {
    let dir: string;

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'daff-tsconfig-'));
    });

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    it('writes the conditions when the module resolution supports them', () => {
      writeFileSync(join(dir, 'tsconfig.json'), '{ "compilerOptions": { "module": "preserve" } }');

      expect(daffVersioningSyncTsConfig(join(dir, 'tsconfig.json'), ['cart-magento-2.4.7'])).toEqual('updated');
      expect(JSON.parse(readFileSync(join(dir, 'tsconfig.json'), 'utf-8')).compilerOptions.customConditions).toEqual(['cart-magento-2.4.7']);
    });

    it('reports when the conditions are already up to date', () => {
      writeFileSync(join(dir, 'tsconfig.json'), '{ "compilerOptions": { "moduleResolution": "bundler", "module": "esnext", "customConditions": ["cart-magento-2.4.7"] } }');

      expect(daffVersioningSyncTsConfig(join(dir, 'tsconfig.json'), ['cart-magento-2.4.7'])).toEqual('unchanged');
    });

    it('does not write the conditions when the module resolution does not support them', () => {
      const text = '{ "compilerOptions": { "module": "commonjs", "moduleResolution": "node10" } }';
      writeFileSync(join(dir, 'tsconfig.json'), text);

      expect(daffVersioningSyncTsConfig(join(dir, 'tsconfig.json'), ['cart-magento-2.4.7'])).toEqual('unsupported');
      expect(readFileSync(join(dir, 'tsconfig.json'), 'utf-8')).toEqual(text);
    });
  });

  describe('daffVersioningFindTsConfigs', () => {
    let root: string;

    const write = (path: string, config: object) => {
      mkdirSync(join(root, path, '..'), { recursive: true });
      writeFileSync(join(root, path), JSON.stringify(config));
    };

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'daff-tsconfigs-'));
    });

    afterEach(() => {
      rmSync(root, { recursive: true, force: true });
    });

    it('returns the tsconfig that the app and spec tsconfigs extend in a project at the workspace root', () => {
      write('tsconfig.json', { compilerOptions: {}});
      write('tsconfig.app.json', { extends: './tsconfig.json' });
      write('tsconfig.spec.json', { extends: './tsconfig' });

      expect(daffVersioningFindTsConfigs(root, '', 'tsconfig.app.json')).toEqual([join(root, 'tsconfig.json')]);
    });

    it('returns the project tsconfig that the app and spec tsconfigs extend in an Nx project', () => {
      write('tsconfig.base.json', { compilerOptions: {}});
      write('apps/app-a/tsconfig.json', { extends: '../../tsconfig.base.json' });
      write('apps/app-a/tsconfig.app.json', { extends: './tsconfig.json' });
      write('apps/app-a/tsconfig.spec.json', { extends: './tsconfig.json' });

      expect(daffVersioningFindTsConfigs(root, 'apps/app-a', 'apps/app-a/tsconfig.app.json')).toEqual([join(root, 'apps/app-a/tsconfig.json')]);
    });

    it('returns the app and spec tsconfigs when they only share the workspace tsconfig', () => {
      write('tsconfig.json', { compilerOptions: {}});
      write('projects/app-a/tsconfig.app.json', { extends: '../../tsconfig.json' });
      write('projects/app-a/tsconfig.spec.json', { extends: '../../tsconfig.json' });

      expect(daffVersioningFindTsConfigs(root, 'projects/app-a', 'projects/app-a/tsconfig.app.json').sort()).toEqual([
        join(root, 'projects/app-a/tsconfig.app.json'),
        join(root, 'projects/app-a/tsconfig.spec.json'),
      ]);
    });

    it('returns nothing when the project has no tsconfig', () => {
      expect(daffVersioningFindTsConfigs(root, 'projects/app-a')).toEqual([]);
    });
  });

  describe('daffVersioningTsConfigMatches', () => {
    let dir: string;

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'daff-tsconfig-match-'));
    });

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    it('matches the driver conditions inherited from an extended tsconfig and ignores other conditions', () => {
      writeFileSync(join(dir, 'tsconfig.json'), '{ "compilerOptions": { "module": "preserve", "customConditions": ["cart-magento-2.4.7", "my-condition"] } }');
      writeFileSync(join(dir, 'tsconfig.spec.json'), '{ "extends": "./tsconfig.json" }');

      expect(daffVersioningTsConfigMatches(join(dir, 'tsconfig.spec.json'), ['cart-magento-2.4.7'])).toBeTrue();
    });

    it('does not match outdated driver conditions', () => {
      writeFileSync(join(dir, 'tsconfig.json'), '{ "compilerOptions": { "module": "preserve", "customConditions": ["cart-magento-2.4.6"] } }');

      expect(daffVersioningTsConfigMatches(join(dir, 'tsconfig.json'), ['cart-magento-2.4.7'])).toBeFalse();
    });

    it('does not match a tsconfig without customConditions', () => {
      writeFileSync(join(dir, 'tsconfig.json'), '{ "compilerOptions": { "module": "preserve" } }');

      expect(daffVersioningTsConfigMatches(join(dir, 'tsconfig.json'), ['cart-magento-2.4.7'])).toBeFalse();
    });
  });
});
