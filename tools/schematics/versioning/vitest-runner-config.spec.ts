import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  mkdirSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import {
  daffVersioningFindVitestConfig,
  daffVersioningVitestConfigText,
} from './vitest-runner-config';

describe('@daffodil/commerce/versioning | vitest runner config', () => {
  describe('daffVersioningFindVitestConfig', () => {
    let workspaceRoot: string;

    beforeEach(() => {
      workspaceRoot = mkdtempSync(join(tmpdir(), 'daff-vitest-config-'));
    });

    afterEach(() => {
      rmSync(workspaceRoot, { recursive: true, force: true });
    });

    it('returns nothing when no runner config is set', () => {
      expect(daffVersioningFindVitestConfig(undefined, workspaceRoot, '')).toBeUndefined();
      expect(daffVersioningFindVitestConfig(false, workspaceRoot, '')).toBeUndefined();
    });

    it('resolves a runner config path against the workspace root', () => {
      expect(daffVersioningFindVitestConfig('apps/shop/vitest.config.mts', workspaceRoot, 'apps/shop')).toEqual(join(workspaceRoot, 'apps/shop/vitest.config.mts'));
    });

    it('finds the base config in the project root before the workspace root', () => {
      mkdirSync(join(workspaceRoot, 'apps/shop'), { recursive: true });
      writeFileSync(join(workspaceRoot, 'vitest-base.config.ts'), '');
      writeFileSync(join(workspaceRoot, 'apps/shop/vitest-base.config.mts'), '');

      expect(daffVersioningFindVitestConfig(true, workspaceRoot, 'apps/shop')).toEqual(join(workspaceRoot, 'apps/shop/vitest-base.config.mts'));
    });

    it('falls back to the base config in the workspace root', () => {
      writeFileSync(join(workspaceRoot, 'vitest-base.config.ts'), '');

      expect(daffVersioningFindVitestConfig(true, workspaceRoot, 'apps/shop')).toEqual(join(workspaceRoot, 'vitest-base.config.ts'));
    });

    it('returns nothing when searching finds no base config', () => {
      expect(daffVersioningFindVitestConfig(true, workspaceRoot, 'apps/shop')).toBeUndefined();
    });
  });

  describe('daffVersioningVitestConfigText', () => {
    it('adds the conditions to resolve.conditions', () => {
      const text = daffVersioningVitestConfigText(['cart-magento-2.4.7']);

      expect(text).toContain('const base = {};');
      expect(text).toContain('const conditions = ["cart-magento-2.4.7"];');
      expect(text).toContain('{ resolve: { conditions } }');
    });

    it('extends the base config', () => {
      const text = daffVersioningVitestConfigText(['cart-magento-2.4.7'], '/workspace/vitest-base.config.ts');

      expect(text).toContain('import base from "/workspace/vitest-base.config.ts";');
    });
  });
});
